	# Copyright (c) 2026, Dharmendra Lohar and contributors
# For license information, please see license.txt

import frappe
from frappe.model.document import Document
from frappe import _
from frappe.model.mapper import get_mapped_doc
from frappe.utils import flt, get_link_to_form, nowdate, add_days
class PurchaseRequest(Document):
	pass



@frappe.whitelist()
def make_material_request(source_name, target_doc=None):


	def set_missing_values(source, target):
		target.material_request_type = "Purchase"
		target.run_method("set_missing_values")

	def update_item(source, target, source_parent):
		target.schedule_date = frappe.utils.add_days(frappe.utils.nowdate(), 7)

	doclist = get_mapped_doc(
		"Purchase Request",
		source_name,
		{
			"Purchase Request": {
				"doctype": "Material Request",
				"field_map": {
					"name": "purchase_request",
					"required_by": "schedule_date",
					"set_target_warehouse":"set_warehouse"
				}

			},
			"Purchase Request Items": {
				"doctype": "Material Request Item",
				"field_map": {
					"item_code": "item_code",
					"item_name": "item_name",
					"quantity": "qty",
					"uom": "uom",
					"target_warehouse": "warehouse",
					"description": "description",
					"item_group": "item_group"
				},
				"postprocess": update_item
			}
		},
		target_doc,
		set_missing_values
	)
	doclist.save()
	return doclist
