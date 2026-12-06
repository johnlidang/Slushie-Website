import { STORE_CONFIG } from '../data/storeConfig.js';
import {
  getProductById,
  getActiveTier,
  getEffectiveUnitPrice,
  subscribeProducts,
} from '../data/products.js';

const STORAGE_KEY = 'valley_frost_b2b_cart_v1';

class CartStore {
  constructor() {
    this.items = this._load();
    this.listeners = new Set();
    subscribeProducts(() => {
      // Re-sync cart totals & stock limits whenever live Supabase catalog refreshes
      this.items = this.items.filter((entry) => Boolean(getProductById(entry.productId)));
      this._notify();
    });
  }

  _load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed.filter(
        (entry) =>
          entry &&
          typeof entry.productId === 'string' &&
          Number.isInteger(entry.quantity) &&
          entry.quantity > 0 &&
          getProductById(entry.productId)
      );
    } catch {
      return [];
    }
  }

  _save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.items));
    } catch {
      // Ignore storage quota / private mode issues
    }
  }

  _notify() {
    this._save();
    const snapshot = this.getSummary();
    for (const listener of this.listeners) {
      listener(snapshot);
    }
  }

  subscribe(listener) {
    this.listeners.add(listener);
    listener(this.getSummary());
    return () => this.listeners.delete(listener);
  }

  addItem(productId, quantity = 1) {
    const qty = Math.max(1, Math.min(999, Math.floor(Number(quantity) || 1)));
    const product = getProductById(productId);
    if (!product) return;

    const existing = this.items.find((item) => item.productId === productId);
    if (existing) {
      existing.quantity = Math.min(999, existing.quantity + qty);
    } else {
      this.items.push({ productId, quantity: qty });
    }
    this._notify();
  }

  updateQuantity(productId, nextQuantity) {
    const qty = Math.floor(Number(nextQuantity));
    if (!Number.isFinite(qty) || qty <= 0) {
      this.removeItem(productId);
      return;
    }
    const existing = this.items.find((item) => item.productId === productId);
    if (!existing) return;
    existing.quantity = Math.min(999, qty);
    this._notify();
  }

  removeItem(productId) {
    this.items = this.items.filter((item) => item.productId !== productId);
    this._notify();
  }

  clearCart() {
    this.items = [];
    this._notify();
  }

  getSummary() {
    let rawSubtotal = 0;
    let subtotal = 0;
    let totalUnits = 0;

    const lines = this.items
      .map((entry) => {
        const product = getProductById(entry.productId);
        if (!product) return null;

        const tier = getActiveTier(product, entry.quantity);
        const unitPrice = getEffectiveUnitPrice(product, entry.quantity);
        const lineRawTotal = Math.round(product.basePrice * entry.quantity * 100) / 100;
        const lineTotal = Math.round(unitPrice * entry.quantity * 100) / 100;
        const lineSavings = Math.round((lineRawTotal - lineTotal) * 100) / 100;

        rawSubtotal += lineRawTotal;
        subtotal += lineTotal;
        totalUnits += entry.quantity;

        return {
          product,
          quantity: entry.quantity,
          tier,
          unitPrice,
          lineRawTotal,
          lineTotal,
          lineSavings,
        };
      })
      .filter(Boolean);

    rawSubtotal = Math.round(rawSubtotal * 100) / 100;
    subtotal = Math.round(subtotal * 100) / 100;
    const bulkSavings = Math.round((rawSubtotal - subtotal) * 100) / 100;

    const qualifiesForFreeDelivery =
      subtotal >= STORE_CONFIG.freeDeliveryThreshold || lines.length === 0;
    const amountToFreeDelivery = Math.max(
      0,
      Math.round((STORE_CONFIG.freeDeliveryThreshold - subtotal) * 100) / 100
    );
    const deliveryFee =
      lines.length === 0 ? 0 : qualifiesForFreeDelivery ? 0 : STORE_CONFIG.flatDeliveryFee;
    const estimatedTotal = Math.round((subtotal + deliveryFee) * 100) / 100;

    return {
      lines,
      totalUnits,
      lineCount: lines.length,
      rawSubtotal,
      subtotal,
      bulkSavings,
      qualifiesForFreeDelivery,
      amountToFreeDelivery,
      deliveryFee,
      estimatedTotal,
    };
  }
}

export const cartStore = new CartStore();
