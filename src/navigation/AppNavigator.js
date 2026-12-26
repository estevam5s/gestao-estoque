import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { createDrawerNavigator } from '@react-navigation/drawer';
import { CustomDrawerContent } from '../components/navigation/CustomDrawerContent';
import { useApp } from '../context/AppContext';

// Importar todas as telas
import { LoginScreen } from '../screens/auth/LoginScreen';
import { DashboardScreen } from '../screens/dashboard/DashboardScreen';
import { InventoryScreen } from '../screens/inventory/InventoryScreen';
import { InventoryMovementScreen } from '../screens/inventory/InventoryMovementScreen';
import { ProductDetailsScreen } from '../screens/inventory/ProductDetailsScreen';
import { AddProductScreen } from '../screens/inventory/AddProductScreen';
import { NotificationsScreen } from '../screens/notifications/NotificationsScreen';
import { LowStockScreen } from '../screens/reports/LowStockScreen';
import { ReportsScreen } from '../screens/reports/ReportsScreen';
import { AIAnalysisScreen } from '../screens/ai/AIAnalysisScreen';
import { SettingsScreen } from '../screens/settings/SettingsScreen';
import { SalesScreen } from '../screens/sales/SalesScreen';
import { SuppliersScreen } from '../screens/suppliers/SuppliersScreen';
import { SupplierDetailsScreen } from '../screens/suppliers/SupplierDetailsScreen';
import { AddSupplierScreen } from '../screens/suppliers/AddSupplierScreen';
import { MenuPlanningScreen } from '../screens/menu/MenuPlanningScreen';
import { CostAnalysisScreen } from '../screens/costs/CostAnalysisScreen';
import { BackupExportScreen } from '../screens/backup/BackupExportScreen';
import { UserManagementScreen } from '../screens/users/UserManagementScreen';
import { TestScreen } from '../screens/test/TestScreen';
import { DiagnosticScreen } from '../screens/diagnostic/DiagnosticScreen';
import { WriteTestScreen } from '../screens/diagnostic/WriteTestScreen';

const Stack = createStackNavigator();
const Drawer = createDrawerNavigator();

const MainDrawerNavigator = () => (
  <Drawer.Navigator
    drawerContent={props => <CustomDrawerContent {...props} />}
    screenOptions={{
      headerShown: false,
      drawerType: 'front',
      overlayColor: 'rgba(0, 0, 0, 0.5)',
      drawerStyle: {
        width: 280,
        backgroundColor: '#FFFFFF',
      },
    }}
  >
    <Drawer.Screen name="Dashboard" component={DashboardScreen} />
    <Drawer.Screen name="Inventory" component={InventoryScreen} />
    <Drawer.Screen name="InventoryMovement" component={InventoryMovementScreen} />
    <Drawer.Screen name="Reports" component={ReportsScreen} />
    <Drawer.Screen name="AIAnalysis" component={AIAnalysisScreen} />
    <Drawer.Screen name="Test" component={TestScreen} />
    <Drawer.Screen name="Diagnostic" component={DiagnosticScreen} />
    <Drawer.Screen name="WriteTest" component={WriteTestScreen} />
    <Drawer.Screen name="Sales" component={SalesScreen} />
    <Drawer.Screen name="Suppliers" component={SuppliersScreen} />
    <Drawer.Screen name="MenuPlanning" component={MenuPlanningScreen} />
    <Drawer.Screen name="CostAnalysis" component={CostAnalysisScreen} />
    <Drawer.Screen name="BackupExport" component={BackupExportScreen} />
    <Drawer.Screen name="UserManagement" component={UserManagementScreen} />
    <Drawer.Screen name="Settings" component={SettingsScreen} />
  </Drawer.Navigator>
);

export const AppNavigator = () => {
  const { user } = useApp();
  
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        gestureEnabled: false,
      }}
    >
      {!user ? (
        <Stack.Screen name="Login" component={LoginScreen} />
      ) : (
        <>
          <Stack.Screen name="Main" component={MainDrawerNavigator} />
          <Stack.Screen name="Notifications" component={NotificationsScreen} />
          <Stack.Screen name="LowStock" component={LowStockScreen} />
          <Stack.Screen name="ProductDetails" component={ProductDetailsScreen} />
          <Stack.Screen name="AddProduct" component={AddProductScreen} />
          <Stack.Screen name="SupplierDetails" component={SupplierDetailsScreen} />
          <Stack.Screen name="AddSupplier" component={AddSupplierScreen} />
        </>
      )}
    </Stack.Navigator>
  );
};