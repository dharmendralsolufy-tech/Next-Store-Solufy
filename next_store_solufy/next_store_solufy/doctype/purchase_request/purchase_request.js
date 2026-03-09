frappe.ui.form.on("Purchase Request", {
    refresh(frm) {
        if (frm.doc.docstatus === 1) {

            frm.add_custom_button(__('Item'), function () {
                create_item(frm);
            }, __('Create'));

            frm.add_custom_button(__('Material Request'), function () {
                create_material_request(frm);
            }, __('Create'));

        }
    },

    required_by(frm) {
        if (frm.doc.required_by) {
            if (frm.doc.items && frm.doc.items.length > 0) {
                frm.doc.items.forEach(row => {
                    frappe.model.set_value(row.doctype, row.name, 'required_by', frm.doc.required_by);
                });
                frm.refresh_field('items');
                frappe.show_alert({
                    message: __('Required By date updated for all items'),
                    indicator: 'green'
                });
            }
        }
    },

    set_target_warehouse(frm) {
        // Fixed: use set_target_warehouse instead of target_warehouse
        if (frm.doc.set_target_warehouse) {
            if (frm.doc.items && frm.doc.items.length > 0) {
                frm.doc.items.forEach(row => {
                    frappe.model.set_value(row.doctype, row.name, 'target_warehouse', frm.doc.set_target_warehouse);
                });
                frm.refresh_field('items');
                frappe.show_alert({
                    message: __('Target Warehouse updated for all items'),
                    indicator: 'green'
                });
            }
        }
    }
});

function create_item(frm) {

    let fields = [
        {
            fieldname: "item_code",
            fieldtype: "Data",
            label: "Item Code",
            in_list_view: 1,
        },
        {
            fieldname: "item_name",
            fieldtype: "Data",
            label: "Item Name",
            in_list_view: 1,
        },
        {
            fieldname: "item_group",
            fieldtype: "Link",
            label: "Item Group",
            options: "Item Group",
            in_list_view: 1,
        },
        {
            fieldname: "maintain_stock",
            fieldtype: "Check",
            label: "Maintain Stock",
            in_list_view: 1,
        },
        {
            fieldname: "uom",
            fieldtype: "Link",
            label: "UOM",
            options: "UOM",
            in_list_view: 1
        }
    ];

    let dialog = new frappe.ui.Dialog({
        title: "Select Items",
        size: "large",
        fields: [
            {
                fieldname: "items",
                fieldtype: "Table",
                label: "Items",
                in_place_edit: true,
                fields: fields
            }
        ],
        primary_action_label: "Create",
        primary_action(values) {

            let selected_items = values.items;

            if (!selected_items || selected_items.length === 0) {
                frappe.msgprint("Please select items");
                return;
            }

            selected_items.forEach(row => {
                frappe.call({
                    method: "frappe.client.insert",
                    args: {
                        doc: {
                            doctype: "Item",
                            item_code: row.item_code,
                            item_name: row.item_name,
                            item_group: row.item_group,
                            is_stock_item: row.maintain_stock,
                            stock_uom: row.uom,
                            uoms: [
                                {
                                    uom: row.uom,
                                    conversion_factor: 1
                                }
                            ]
                        }
                    },
                    callback: function(r) {
                        if (r.message) {
                            frappe.show_alert({
                                message: __('Item {0} created successfully', [r.message.name]),
                                indicator: 'green'
                            });
                        }
                    }
                });
            });

            dialog.hide();
        }
    });

    dialog.show();

    let grid = dialog.fields_dict.items.grid;

    grid.df.data = [];

    (frm.doc.items || []).forEach(row => {
        grid.df.data.push({
            item_code: row.item_code,
            item_name: row.item_name,
            item_group: row.item_group,
            maintain_stock: row.maintain_stock,
            uom: row.uom
        });
    });

    grid.refresh();
}

function create_material_request(frm) {
    frappe.model.open_mapped_doc({
        method: "next_store_solufy.next_store_solufy.doctype.purchase_request.purchase_request.make_material_request",
        frm: frm
    });
}
