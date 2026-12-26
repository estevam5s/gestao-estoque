import { movementService } from '../src/services/movementService';

async function runTest() {
  console.log('Starting movement create test');
  try {
    const result = await movementService.createMovement({
      product_id: '00000000-0000-0000-0000-000000000000', // exemplo
      type: 'entrada',
      quantity: 1,
      unit_cost: 1.0,
      notes: 'Teste automático',
      supplier: 'Teste',
      invoice_number: 'TEST-123'
    });

    console.log('Result:', result);
  } catch (err) {
    console.error('Runtime error during test:', err);
  }
}

runTest();
