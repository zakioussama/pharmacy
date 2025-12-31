import { db } from '../config/database.js';

export const getAllInventory = async (req, res, next) => {
  try {
    const { search, available, category } = req.query;

    let query = 'SELECT * FROM inventory WHERE 1=1';
    const params = [];

    if (search) {
      query += ' AND (name LIKE ? OR sku LIKE ?)';
      params.push(`%${search}%`, `%${search}%`);
    }

    if (available !== undefined) {
      if (available === 'true') {
        query += ' AND quantity > 0';
      } else {
        query += ' AND quantity = 0';
      }
    }

    if (category) {
      query += ' AND category = ?';
      params.push(category);
    }

    query += ' ORDER BY name ASC';

    const [items] = await db.query(query, params);

    res.json({
      items: items.map(row => ({
        id: row.id,
        name: row.name,
        sku: row.sku,
        category: row.category,
        dosage: row.dosage,
        variant: row.variant,
        quantity: row.quantity,
        minimumStock: row.minimumStock,
        maximumStock: row.maximumStock,
        price: parseFloat(row.price),
        location: row.location
      }))
    });
  } catch (error) {
    next(error);
  }
};

export const getInventoryById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const [items] = await db.query('SELECT * FROM inventory WHERE id = ?', [id]);

    if (items.length === 0) {
      return res.status(404).json({ message: 'Inventory item not found' });
    }

    const item = items[0];
    res.json({
      id: item.id,
      name: item.name,
      sku: item.sku,
      category: item.category,
      dosage: item.dosage,
      variant: item.variant,
      quantity: item.quantity,
      minimumStock: item.minimumStock,
      maximumStock: item.maximumStock,
      price: parseFloat(item.price),
      location: item.location
    });
  } catch (error) {
    next(error);
  }
};

export const updateInventory = async (req, res, next) => {
  try {
    const { id } = req.params;
    const updates = req.body;
    const userId = req.userId;

    // Check if item exists
    const [existing] = await db.query('SELECT * FROM inventory WHERE id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({ message: 'Inventory item not found' });
    }

    const fields = [];
    const values = [];

    if (updates.quantity !== undefined) fields.push('quantity = ?'), values.push(updates.quantity);
    if (updates.name) fields.push('name = ?'), values.push(updates.name);
    if (updates.price) fields.push('price = ?'), values.push(updates.price);
    if (updates.minimumStock) fields.push('minimumStock = ?'), values.push(updates.minimumStock);
    if (updates.maximumStock) fields.push('maximumStock = ?'), values.push(updates.maximumStock);
    if (updates.location) fields.push('location = ?'), values.push(updates.location);

    if (fields.length === 0) {
      return res.status(400).json({ message: 'No fields to update' });
    }

    values.push(id);
    await db.query(
      `UPDATE inventory SET ${fields.join(', ')} WHERE id = ?`,
      values
    );

    // Log action
    await db.query(
      'INSERT INTO audit_logs (userId, action, details, entityType, entityId) VALUES (?, ?, ?, ?, ?)',
      [userId, 'INVENTORY_UPDATED', `Inventory item ${id} updated`, 'inventory', id]
    );

    // Get updated item
    const [updated] = await db.query('SELECT * FROM inventory WHERE id = ?', [id]);

    res.json({
      id: updated[0].id,
      name: updated[0].name,
      quantity: updated[0].quantity,
      price: parseFloat(updated[0].price)
    });
  } catch (error) {
    next(error);
  }
};

export const dispense = async (req, res, next) => {
  try {
    const { prescriptionId, items } = req.body;
    const userId = req.userId;

    if (!prescriptionId || !items || !Array.isArray(items)) {
      return res.status(400).json({ message: 'Prescription ID and items array are required' });
    }

    // Verify prescription exists
    const [prescription] = await db.query('SELECT * FROM prescriptions WHERE id = ?', [prescriptionId]);
    if (prescription.length === 0) {
      return res.status(404).json({ message: 'Prescription not found' });
    }

    // Process each item
    for (const item of items) {
      const { inventoryId, quantity } = item;

      // Get current inventory
      const [inventory] = await db.query('SELECT * FROM inventory WHERE id = ?', [inventoryId]);
      if (inventory.length === 0) {
        return res.status(404).json({ message: `Inventory item ${inventoryId} not found` });
      }

      const currentQuantity = inventory[0].quantity;
      if (currentQuantity < quantity) {
        return res.status(400).json({ 
          message: `Insufficient stock for ${inventory[0].name}. Available: ${currentQuantity}, Requested: ${quantity}` 
        });
      }

      // Update inventory
      await db.query(
        'UPDATE inventory SET quantity = quantity - ? WHERE id = ?',
        [quantity, inventoryId]
      );
    }

    // Update prescription status
    await db.query(
      'UPDATE prescriptions SET status = ? WHERE id = ?',
      ['active', prescriptionId]
    );

    // Log action
    await db.query(
      'INSERT INTO audit_logs (userId, action, details, entityType, entityId) VALUES (?, ?, ?, ?, ?)',
      [userId, 'MEDICATION_DISPENSED', `Prescription ${prescriptionId} dispensed`, 'prescription', prescriptionId]
    );

    res.json({
      message: 'Medication dispensed successfully',
      prescriptionId,
      items
    });
  } catch (error) {
    next(error);
  }
};

export const getLowStock = async (req, res, next) => {
  try {
    const [items] = await db.query(
      `SELECT * FROM inventory 
       WHERE quantity <= minimumStock 
       ORDER BY quantity ASC`
    );

    res.json({
      items: items.map(row => ({
        id: row.id,
        name: row.name,
        sku: row.sku,
        quantity: row.quantity,
        minimumStock: row.minimumStock,
        category: row.category
      })),
      count: items.length
    });
  } catch (error) {
    next(error);
  }
};
