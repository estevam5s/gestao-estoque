import { supabase } from '../config/supabase';

export const supplierService = {
  async getSuppliers() {
    try {
      const { data, error } = await supabase
        .from('suppliers')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        console.warn('supplierService.getSuppliers: fallback to empty', error.message || error);
        return { success: false, error: error.message, suppliers: [] };
      }

      const suppliers = (data || []).map(s => ({
        id: s.id,
        name: s.name,
        contact: s.contact,
        phone: s.phone,
        email: s.email,
        address: s.address,
        category: s.category,
        status: s.status,
        lastOrder: s.last_order,
        productsCount: s.products_count
      }));

      return { success: true, suppliers };
    } catch (error) {
      console.error('Erro supplierService.getSuppliers', error);
      return { success: false, error: error.message, suppliers: [] };
    }
  },

  async createSupplier(payload) {
    try {
      const { data, error } = await supabase
        .from('suppliers')
        .insert([payload])
        .select()
        .maybeSingle();

      if (error) return { success: false, error: error.message };
      return { success: true, supplier: data };
    } catch (error) {
      return { success: false, error: error.message };
    }
  },

  async updateSupplier(id, patch) {
    try {
      const { data, error } = await supabase
        .from('suppliers')
        .update(patch)
        .eq('id', id)
        .select()
        .maybeSingle();

      if (error) return { success: false, error: error.message };
      return { success: true, supplier: data };
    } catch (error) {
      return { success: false, error: error.message };
    }
  },

  async deleteSupplier(id) {
    try {
      const { error } = await supabase
        .from('suppliers')
        .delete()
        .eq('id', id);

      if (error) return { success: false, error: error.message };
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }
};
