const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');

const dataFile = path.join(__dirname, '..', 'data', 'assignments.json');

const assignmentSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  course: { type: String, required: true, trim: true },
  description: { type: String, trim: true, default: '' },
  dueDate: { type: Date, required: true },
  priority: { type: String, enum: ['Low', 'Medium', 'High'], default: 'Medium' },
  status: { type: String, enum: ['Pending', 'In Progress', 'Completed'], default: 'Pending' }
}, { timestamps: true });

const MongoAssignment = mongoose.model('Assignment', assignmentSchema);

// Small JSON-backed model for local testing without MongoDB Atlas.
class LocalAssignment {
  static readAll() {
    return JSON.parse(fs.readFileSync(dataFile, 'utf8'));
  }

  static writeAll(items) {
    fs.writeFileSync(dataFile, JSON.stringify(items, null, 2));
  }

  static async countDocuments(filter = {}) {
    const items = this.readAll();
    if (filter.status === 'Completed') return items.filter(x => x.status === 'Completed').length;
    if (filter.status && filter.status.$ne) return items.filter(x => x.status !== filter.status.$ne).length;
    return items.length;
  }

  static find() {
    return {
      sort: async () => this.readAll().sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
    };
  }

  static async create(data) {
    const items = this.readAll();
    const now = new Date().toISOString();
    const item = {
      _id: Date.now().toString() + Math.random().toString(16).slice(2, 8),
      ...data,
      dueDate: new Date(data.dueDate).toISOString(),
      priority: data.priority || 'Medium',
      status: data.status || 'Pending',
      createdAt: now,
      updatedAt: now
    };
    items.push(item);
    this.writeAll(items);
    return item;
  }

  static async findById(id) {
    return this.readAll().find(x => x._id === id) || null;
  }

  static async findByIdAndUpdate(id, data) {
    const items = this.readAll();
    const index = items.findIndex(x => x._id === id);
    if (index === -1) return null;
    items[index] = { ...items[index], ...data, dueDate: new Date(data.dueDate).toISOString(), updatedAt: new Date().toISOString() };
    this.writeAll(items);
    return items[index];
  }

  static async findByIdAndDelete(id) {
    const items = this.readAll();
    const index = items.findIndex(x => x._id === id);
    if (index === -1) return null;
    const [removed] = items.splice(index, 1);
    this.writeAll(items);
    return removed;
  }
}

module.exports = process.env.USE_LOCAL_DATA === 'true' ? LocalAssignment : MongoAssignment;
