
import express from 'express';
import cors from 'cors';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const app = express();

app.use(cors());
app.use(express.json());

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DB = path.join(__dirname, 'db.json');

const read = async () =>
  JSON.parse(await fs.readFile(DB, 'utf8'));

const write = async (data) =>
  fs.writeFile(DB, JSON.stringify(data, null, 2));

const atVendor = (o) =>
  Math.max(
    0,
    o.dispatchedQty -
      o.acceptedQty -
      o.rejectedQty -
      o.reworkQty -
      o.scrapQty
  );

const remainingToDispatch = (o) =>
  Math.max(0, o.totalQty - o.dispatchedQty);

const updateOrder = (o) => {
  o.pendingQty = atVendor(o);

  const returned =
    o.acceptedQty +
    o.rejectedQty +
    o.reworkQty +
    o.scrapQty;

  if (o.dispatchedQty === o.totalQty && o.pendingQty === 0) {
    o.status = 'Closed';
  } else if (o.dispatchedQty === 0) {
    o.status = 'Open';
  } else if (returned === 0 && remainingToDispatch(o) > 0) {
    o.status = 'Partially Dispatched';
  } else if (returned > 0 && o.pendingQty > 0) {
    o.status = 'Partially Returned';
  } else {
    o.status = 'In Process';
  }
};

app.get('/orders', async (req, res) => {
  try {
    const { status: st, subcontractor, overdue } = req.query;
    const db = await read();

    let rows = db.orders;

    if (st) {
      rows = rows.filter(o => o.status === st);
    }

    if (subcontractor) {
      rows = rows.filter(o => o.subcontractor === subcontractor);
    }

    if (overdue === 'true') {
      rows = rows.filter(o =>
        atVendor(o) > 0 &&
        new Date(`${o.expectedReturnDate}T23:59:59`) < new Date()
      );
    }

    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: 'Unable to fetch orders.' });
  }
});

app.get('/orders/:id', async (req, res) => {
  try {
    const db = await read();
    const o = db.orders.find(x => x.id === req.params.id);

    if (!o) {
      return res.status(404).json({ error: 'Order not found' });
    }

    res.json(o);
  } catch (error) {
    res.status(500).json({ error: 'Unable to fetch order.' });
  }
});

app.post('/orders/:id/dispatch', async (req, res) => {
  try {
    const db = await read();
    const o = db.orders.find(x => x.id === req.params.id);

    if (!o) {
      return res.status(404).json({ error: 'Order not found' });
    }

    const { challanNo, date, quantity } = req.body;
    const remaining = remainingToDispatch(o);

    if (
      typeof challanNo !== 'string' ||
      !challanNo.trim() ||
      !date ||
      !Number.isInteger(quantity) ||
      quantity <= 0 ||
      quantity > remaining
    ) {
      return res.status(400).json({
        error: 'Invalid dispatch details or quantity exceeds remaining order quantity.'
      });
    }

    o.dispatchedQty += quantity;

    o.history.push({
      type: 'Dispatch',
      date,
      quantities: quantity,
      challanNo: challanNo.trim()
    });

    updateOrder(o);

    await write(db);

    res.json(o);
  } catch (error) {
    res.status(500).json({ error: 'Unable to record dispatch.' });
  }
});

app.post('/orders/:id/return', async (req, res) => {
  try {
    const db = await read();
    const o = db.orders.find(x => x.id === req.params.id);

    if (!o) {
      return res.status(404).json({ error: 'Order not found' });
    }

    const {
      accepted = 0,
      rejected = 0,
      rework = 0,
      scrap = 0
    } = req.body;

    const values = [accepted, rejected, rework, scrap];
    const total = values.reduce((a, b) => a + b, 0);

    if (
      values.some(v => !Number.isInteger(v) || v < 0) ||
      total <= 0 ||
      total > atVendor(o)
    ) {
      return res.status(400).json({
        error: 'Return quantities must be non-negative whole numbers and cannot exceed pieces at subcontractor.'
      });
    }

    o.acceptedQty += accepted;
    o.rejectedQty += rejected;
    o.reworkQty += rework;
    o.scrapQty += scrap;

    o.history.push({
      type: 'Return',
      date: new Date().toISOString().slice(0, 10),
      quantities: total,
      accepted,
      rejected,
      rework,
      scrap
    });

    updateOrder(o);

    await write(db);

    res.json(o);
  } catch (error) {
    res.status(500).json({ error: 'Unable to record return.' });
  }
});

app.listen(3001, () => {
  console.log('Mock API running at http://localhost:3001');
});
