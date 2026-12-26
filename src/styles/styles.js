import { StyleSheet, Platform, Dimensions } from 'react-native';
import { theme } from '../constants/theme';

const { width, height } = Dimensions.get('window');

export const styles = StyleSheet.create({
  // Estilos Gerais
  screenContainer: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: theme.colors.background,
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: theme.colors.text,
  },

  // Estilos de Login
  loginContainer: {
    flex: 1,
  },
  loginGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  loginContent: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 30,
  },
  loginLogoContainer: {
    alignItems: 'center',
    marginBottom: 40,
  },
  loginLogo: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  loginTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFF',
    marginBottom: 5,
  },
  loginSubtitle: {
    fontSize: 16,
    color: '#FFF',
    opacity: 0.9,
  },
  loginCard: {
    backgroundColor: '#FFF',
    borderRadius: 15,
    padding: 25,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 10,
      },
      android: {
        elevation: 8,
      },
    }),
  },
  loginCardTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: theme.colors.text,
    textAlign: 'center',
    marginBottom: 25,
  },
  loginInput: {
    marginBottom: 15,
    backgroundColor: '#FFF',
  },
  passwordContainer: {
    marginBottom: 15,
  },
  loginError: {
    color: theme.colors.error,
    textAlign: 'center',
    marginBottom: 15,
    fontSize: 14,
  },
  loginButton: {
    backgroundColor: theme.colors.primary,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 10,
  },
  loginButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  loginHelpContainer: {
    alignItems: 'center',
    marginTop: 20,
  },
  loginHelpText: {
    color: theme.colors.primary,
    fontSize: 14,
  },
  loginFooter: {
    alignItems: 'center',
    marginTop: 30,
  },
  loginFooterText: {
    color: '#FFF',
    opacity: 0.8,
    fontSize: 12,
  },

  // Estilos do Header
  appHeader: {
    backgroundColor: theme.colors.primary,
    elevation: 4,
  },
  appHeaderTitle: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  notificationIcon: {
    marginRight: 5,
  },
  notificationBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: theme.colors.error,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    fontSize: 10,
  },

  // Estilos do Dashboard
  dashboardContent: {
    padding: 15,
  },
  statsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 15,
    gap: 10,
  },
  statCard: {
    backgroundColor: '#FFF',
    borderRadius: 8,
    padding: 15,
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    minWidth: width / 2 - 25,
    borderLeftWidth: 4,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  statIconContainer: {
    marginRight: 12,
  },
  statIconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  statContent: {
    flex: 1,
  },
  statTitle: {
    fontSize: 12,
    color: '#666',
    marginBottom: 2,
  },
  statValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: theme.colors.text,
  },
  alertCard: {
    marginBottom: 15,
    borderRadius: 8,
  },
  alertCardContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  alertIcon: {
    marginRight: 12,
  },
  alertTextContainer: {
    flex: 1,
  },
  alertTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 3,
  },
  alertMessage: {
    fontSize: 14,
    color: '#666',
  },
  chartCard: {
    marginBottom: 15,
    borderRadius: 8,
  },
  aiCard: {
    marginBottom: 15,
    borderRadius: 8,
  },
  aiText: {
    fontSize: 14,
    lineHeight: 20,
    color: theme.colors.text,
  },
  aiButton: {
    marginTop: 10,
  },
  noDataText: {
    textAlign: 'center',
    color: '#999',
    fontStyle: 'italic',
    marginVertical: 20,
  },

  // Estilos do Drawer
  drawerContainer: {
    flex: 1,
  },
  drawerHeader: {
    paddingTop: 50,
    paddingBottom: 20,
    paddingHorizontal: 20,
  },
  drawerUserInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  drawerAvatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  drawerUserTexts: {
    flex: 1,
  },
  drawerUserName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFF',
    marginBottom: 3,
  },
  drawerUserRole: {
    fontSize: 14,
    color: '#FFF',
    opacity: 0.9,
  },
  drawerMenu: {
    flex: 1,
    paddingTop: 10,
  },
  drawerMenuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 15,
    paddingHorizontal: 20,
  },
  drawerMenuItemText: {
    fontSize: 16,
    color: theme.colors.text,
    marginLeft: 15,
  },
  drawerDivider: {
    marginVertical: 5,
  },
  drawerFooter: {
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
  },
  drawerLogoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  drawerLogoutText: {
    fontSize: 16,
    color: theme.colors.error,
    marginLeft: 15,
  },

  // Estilos do Inventário
  inventoryContent: {
    flex: 1,
  },
  searchBar: {
    margin: 15,
    marginBottom: 10,
  },
  inventoryList: {
    padding: 15,
    paddingTop: 0,
  },
  inventoryCard: {
    marginBottom: 10,
    borderRadius: 8,
  },
  inventoryCardContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  inventoryImageContainer: {
    marginRight: 15,
  },
  inventoryImage: {
    width: 50,
    height: 50,
    borderRadius: 8,
  },
  inventoryImagePlaceholder: {
    width: 50,
    height: 50,
    borderRadius: 8,
    backgroundColor: '#F0F0F0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  inventoryInfo: {
    flex: 1,
  },
  inventoryName: {
    fontSize: 16,
    fontWeight: '500',
    color: theme.colors.text,
    marginBottom: 2,
  },
  inventoryCategory: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
  },
  inventoryStockRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  inventoryQuantity: {
    fontSize: 14,
    color: theme.colors.success,
    fontWeight: '500',
  },
  inventoryQuantityLow: {
    color: theme.colors.error,
  },
  inventoryBadge: {
    backgroundColor: theme.colors.error,
    marginLeft: 8,
  },
  inventoryPrice: {
    alignItems: 'flex-end',
    flexDirection: 'row',
    alignItems: 'center',
  },
  inventoryPriceValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.colors.text,
    marginRight: 5,
  },
  fab: {
    position: 'absolute',
    right: 15,
    bottom: 15,
    backgroundColor: theme.colors.primary,
  },

  markdownContainer: {
    flex: 1,
  },
  markdownH1: {
    fontSize: 18,
    fontWeight: 'bold',
    color: theme.colors.text,
    marginVertical: 8,
  },
  markdownH2: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.colors.text,
    marginVertical: 6,
  },
  markdownH3: {
    fontSize: 14,
    fontWeight: 'bold',
    color: theme.colors.text,
    marginVertical: 4,
  },
  markdownText: {
    fontSize: 14,
    lineHeight: 20,
    color: theme.colors.text,
    marginVertical: 2,
  },
  markdownBold: {
    fontSize: 14,
    fontWeight: 'bold',
    color: theme.colors.text,
    marginVertical: 2,
  },
  markdownListItem: {
    fontSize: 14,
    lineHeight: 20,
    color: theme.colors.text,
    marginVertical: 1,
    marginLeft: 10,
  },

  // Estilos para Notificações
  notificationsContent: {
    flex: 1,
    padding: 15,
  },
  notificationActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 15,
  },
  notificationActionButton: {
    flex: 1,
    marginHorizontal: 5,
  },
  notificationsList: {
    paddingBottom: 20,
  },
  notificationCard: {
    marginBottom: 10,
    borderRadius: 8,
  },
  notificationCardUnread: {
    borderLeftWidth: 4,
    borderLeftColor: theme.colors.primary,
  },
  notificationContent: {
    padding: 15,
  },
  notificationHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  notificationIcon: {
    marginRight: 12,
    marginTop: 2,
  },
  notificationTextContainer: {
    flex: 1,
  },
  notificationTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.colors.text,
    marginBottom: 4,
  },
  notificationMessage: {
    fontSize: 14,
    color: '#666',
    marginBottom: 6,
    lineHeight: 18,
  },
  notificationDate: {
    fontSize: 12,
    color: '#999',
  },
  unreadBadge: {
    width: 8,
    height: 8,
    backgroundColor: theme.colors.primary,
    marginLeft: 8,
    marginTop: 4,
  },
  emptyNotifications: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyNotificationsText: {
    fontSize: 16,
    color: '#999',
    marginTop: 16,
  },

  // Estilos para Estoque Baixo
  lowStockContent: {
    flex: 1,
    padding: 15,
  },
  lowStockList: {
    paddingBottom: 20,
  },
  emptyLowStock: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyLowStockText: {
    fontSize: 16,
    color: '#999',
    textAlign: 'center',
  },

  // ... resto dos estilos existentes permanecem iguais ...

  // Estilos Gerais
  screenContainer: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: theme.colors.background,
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: theme.colors.text,
  },

  // Estilos de Login
  loginContainer: {
    flex: 1,
  },
  loginGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  loginContent: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 30,
  },
  loginLogoContainer: {
    alignItems: 'center',
    marginBottom: 40,
  },
  loginLogo: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  loginTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFF',
    marginBottom: 5,
  },
  loginSubtitle: {
    fontSize: 16,
    color: '#FFF',
    opacity: 0.9,
  },
  loginCard: {
    backgroundColor: '#FFF',
    borderRadius: 15,
    padding: 25,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 10,
      },
      android: {
        elevation: 8,
      },
    }),
  },
  loginCardTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: theme.colors.text,
    textAlign: 'center',
    marginBottom: 25,
  },
  loginInput: {
    marginBottom: 15,
    backgroundColor: '#FFF',
  },
  passwordContainer: {
    marginBottom: 15,
  },
  loginError: {
    color: theme.colors.error,
    textAlign: 'center',
    marginBottom: 15,
    fontSize: 14,
  },
  loginButton: {
    backgroundColor: theme.colors.primary,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 10,
  },
  loginButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  loginHelpContainer: {
    alignItems: 'center',
    marginTop: 20,
  },
  loginHelpText: {
    color: theme.colors.primary,
    fontSize: 14,
  },
  loginFooter: {
    alignItems: 'center',
    marginTop: 30,
  },
  loginFooterText: {
    color: '#FFF',
    opacity: 0.8,
    fontSize: 12,
  },

  // Estilos do Header
  appHeader: {
    backgroundColor: theme.colors.primary,
    elevation: 4,
  },
  appHeaderTitle: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  notificationIcon: {
    marginRight: 5,
  },
  notificationBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: theme.colors.error,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    fontSize: 10,
  },

  // Estilos do Dashboard
  dashboardContent: {
    padding: 15,
  },
  statsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 15,
    gap: 10,
  },
  statCard: {
    backgroundColor: '#FFF',
    borderRadius: 8,
    padding: 15,
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    minWidth: width / 2 - 25,
    borderLeftWidth: 4,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  statIconContainer: {
    marginRight: 12,
  },
  statIconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  statContent: {
    flex: 1,
  },
  statTitle: {
    fontSize: 12,
    color: '#666',
    marginBottom: 2,
  },
  statValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: theme.colors.text,
  },
  alertCard: {
    marginBottom: 15,
    borderRadius: 8,
  },
  alertCardContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  alertIcon: {
    marginRight: 12,
  },
  alertTextContainer: {
    flex: 1,
  },
  alertTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 3,
  },
  alertMessage: {
    fontSize: 14,
    color: '#666',
  },
  chartCard: {
    marginBottom: 15,
    borderRadius: 8,
  },
  aiCard: {
    marginBottom: 15,
    borderRadius: 8,
  },
  aiText: {
    fontSize: 14,
    lineHeight: 20,
    color: theme.colors.text,
  },
  aiButton: {
    marginTop: 10,
  },
  noDataText: {
    textAlign: 'center',
    color: '#999',
    fontStyle: 'italic',
    marginVertical: 20,
  },

  // Estilos do Drawer
  drawerContainer: {
    flex: 1,
  },
  drawerHeader: {
    paddingTop: 50,
    paddingBottom: 20,
    paddingHorizontal: 20,
  },
  drawerUserInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  drawerAvatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  drawerUserTexts: {
    flex: 1,
  },
  drawerUserName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFF',
    marginBottom: 3,
  },
  drawerUserRole: {
    fontSize: 14,
    color: '#FFF',
    opacity: 0.9,
  },
  drawerMenu: {
    flex: 1,
    paddingTop: 10,
  },
  drawerMenuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 15,
    paddingHorizontal: 20,
  },
  drawerMenuItemText: {
    fontSize: 16,
    color: theme.colors.text,
    marginLeft: 15,
  },
  drawerDivider: {
    marginVertical: 5,
  },
  drawerFooter: {
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
  },
  drawerLogoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  drawerLogoutText: {
    fontSize: 16,
    color: theme.colors.error,
    marginLeft: 15,
  },

  // Estilos do Inventário
  inventoryContent: {
    flex: 1,
  },
  searchBar: {
    margin: 15,
    marginBottom: 10,
  },
  inventoryList: {
    padding: 15,
    paddingTop: 0,
  },
  inventoryCard: {
    marginBottom: 10,
    borderRadius: 8,
  },
  inventoryCardContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  inventoryImageContainer: {
    marginRight: 15,
  },
  inventoryImage: {
    width: 50,
    height: 50,
    borderRadius: 8,
  },
  inventoryImagePlaceholder: {
    width: 50,
    height: 50,
    borderRadius: 8,
    backgroundColor: '#F0F0F0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  inventoryInfo: {
    flex: 1,
  },
  inventoryName: {
    fontSize: 16,
    fontWeight: '500',
    color: theme.colors.text,
    marginBottom: 2,
  },
  inventoryCategory: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
  },
  inventoryStockRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  inventoryQuantity: {
    fontSize: 14,
    color: theme.colors.success,
    fontWeight: '500',
  },
  inventoryQuantityLow: {
    color: theme.colors.error,
  },
  inventoryBadge: {
    backgroundColor: theme.colors.error,
    marginLeft: 8,
  },
  inventoryPrice: {
    alignItems: 'flex-end',
    flexDirection: 'row',
    alignItems: 'center',
  },
  inventoryPriceValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.colors.text,
    marginRight: 5,
  },
  fab: {
    position: 'absolute',
    right: 15,
    bottom: 15,
    backgroundColor: theme.colors.primary,
  },

  movementContent: {
    flex: 1,
    padding: 15,
  },
  filterContainer: {
    flexDirection: 'row',
    marginBottom: 15,
    gap: 8,
  },
  filterChip: {
    marginRight: 8,
  },
  movementsList: {
    paddingBottom: 20,
  },
  movementCard: {
    marginBottom: 10,
    borderRadius: 8,
  },
  movementContent: {
    padding: 15,
  },
  movementHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  movementInfo: {
    flex: 1,
    marginLeft: 12,
  },
  movementProductName: {
    fontSize: 16,
    fontWeight: '500',
    color: theme.colors.text,
    marginBottom: 2,
  },
  movementDate: {
    fontSize: 12,
    color: '#666',
  },
  movementQuantity: {
    alignItems: 'flex-end',
  },
  movementQuantityText: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  movementNotes: {
    fontSize: 14,
    color: '#666',
    marginTop: 8,
    fontStyle: 'italic',
  },
  emptyMovements: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 50,
  },
  emptyMovementsText: {
    fontSize: 16,
    color: '#999',
    marginTop: 16,
    textAlign: 'center',
  },

  // Estilos para Detalhes do Produto
  productDetailsContent: {
    flex: 1,
    padding: 15,
  },
  productDetailsCard: {
    marginBottom: 15,
    borderRadius: 8,
  },
  productDetailsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },
  productImageContainer: {
    marginRight: 15,
  },
  productImage: {
    width: 80,
    height: 80,
    borderRadius: 8,
  },
  productImagePlaceholder: {
    width: 80,
    height: 80,
    borderRadius: 8,
    backgroundColor: '#F0F0F0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  productHeaderInfo: {
    flex: 1,
  },
  productName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: theme.colors.text,
    marginBottom: 4,
  },
  productCategory: {
    fontSize: 16,
    color: '#666',
    marginBottom: 8,
  },
  lowStockBadge: {
    backgroundColor: '#FFE6E6',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    alignSelf: 'flex-start',
  },
  lowStockText: {
    color: '#CF6679',
    fontSize: 12,
    fontWeight: '500',
  },
  productInfo: {
    marginTop: 10,
  },
  productInfoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  productInfoLabel: {
    fontSize: 14,
    color: '#666',
  },
  productInfoValue: {
    fontSize: 14,
    fontWeight: '500',
    color: theme.colors.text,
  },
  productInfoValueLow: {
    color: '#CF6679',
  },
  productActions: {
    padding: 15,
  },
  deleteButton: {
    borderColor: '#CF6679',
  },
  editFab: {
    position: 'absolute',
    right: 15,
    bottom: 15,
    backgroundColor: theme.colors.primary,
  },
  editForm: {
    marginTop: 10,
  },
  editInput: {
    marginBottom: 15,
    backgroundColor: '#FFF',
  },
  editRow: {
    flexDirection: 'row',
    gap: 10,
  },
  editInputHalf: {
    flex: 1,
  },
  editButtons: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 10,
  },
  editButton: {
    flex: 1,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorText: {
    fontSize: 16,
    color: '#CF6679',
    textAlign: 'center',
  },

  /* ===== Backup / Export Screen ===== */
  card: {
    backgroundColor: '#FFF',
    borderRadius: 10,
    marginVertical: 8,
    padding: 12,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.06,
        shadowRadius: 6,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: theme.colors.text,
    marginBottom: 6,
  },
  cardDescription: {
    fontSize: 13,
    color: '#666',
    marginBottom: 10,
  },
  exportButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 12,
  },
  exportButton: {
    flex: 1,
    marginRight: 8,
  },
  importButton: {
    marginTop: 12,
  },
  backupButton: {
    marginTop: 12,
    alignSelf: 'flex-start'
  },
  backupItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  backupIcon: {
    width: 44,
    height: 44,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
    backgroundColor: '#FFF'
  },
  backupInfo: {
    flex: 1,
  },
  backupName: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.text,
  },
  backupDate: {
    fontSize: 12,
    color: '#777',
    marginTop: 4,
  },
  backupMeta: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 6,
  },
  backupSize: {
    fontSize: 12,
    color: '#666'
  },
  backupType: {
    fontSize: 12,
    color: '#666'
  },
  backupActions: {
    marginLeft: 12,
  },
  autoBackupItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F8F8F8',
  },
  autoBackupInfo: {
    flex: 1,
  },
  autoBackupStatus: {
    alignItems: 'center',
    marginLeft: 12,
  },
  progressContainer: {
    marginTop: 12,
  },
  progressText: {
    fontSize: 13,
    color: theme.colors.text,
    marginBottom: 6,
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 24,
  },
  emptyText: {
    marginTop: 8,
    color: '#999',
  },

  /* ===== Suppliers Screen ===== */
  supplierHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  supplierInfo: {
    flex: 1,
  },
  supplierName: {
    fontSize: 16,
    fontWeight: '700',
    color: theme.colors.text,
  },
  supplierContact: {
    fontSize: 13,
    color: '#666',
    marginTop: 4,
  },
  supplierDetails: {
    marginTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#FAFAFA',
    paddingTop: 8,
  },
  supplierRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
    gap: 8,
  },
  supplierText: {
    fontSize: 13,
    color: '#666'
  },
  supplierFooter: {
    marginTop: 6,
  },
  supplierMeta: {
    fontSize: 12,
    color: '#999'
  },

  // Estilos para Adicionar Produto
  addProductContent: {
    flex: 1,
    padding: 15,
  },
  addProductInput: {
    marginBottom: 15,
    backgroundColor: '#FFF',
  },
  addProductRow: {
    flexDirection: 'row',
    gap: 10,
  },
  addProductInputHalf: {
    flex: 1,
  },
  addProductButton: {
    marginTop: 20,
    paddingVertical: 8,
  },

  // Estilos para Relatórios
  reportsContent: {
    flex: 1,
    padding: 15,
  },
  summaryCard: {
    marginBottom: 15,
    borderRadius: 8,
  },
  summaryItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  summaryLabel: {
    fontSize: 14,
    color: '#666',
  },
  summaryValue: {
    fontSize: 14,
    fontWeight: '500',
    color: theme.colors.text,
  },

  // Estilos para Análise AI
  aiAnalysisContent: {
    flex: 1,
    padding: 15,
  },
  aiPromptCard: {
    marginBottom: 15,
    borderRadius: 8,
  },
  aiPromptInput: {
    marginBottom: 15,
    backgroundColor: '#FFF',
  },
  aiPromptButton: {
    paddingVertical: 4,
  },
  aiSuggestionsCard: {
    marginBottom: 15,
    borderRadius: 8,
  },
  suggestionButton: {
    marginBottom: 8,
  },
  aiResultCard: {
    marginBottom: 15,
    borderRadius: 8,
  },
  aiLoadingContainer: {
    alignItems: 'center',
    paddingVertical: 20,
  },

  // ... resto dos estilos existentes permanecem iguais ...

  // Estilos para Markdown
  markdownContainer: {
    flex: 1,
  },
  markdownH1: {
    fontSize: 18,
    fontWeight: 'bold',
    color: theme.colors.text,
    marginVertical: 8,
  },
  markdownH2: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.colors.text,
    marginVertical: 6,
  },
  markdownH3: {
    fontSize: 14,
    fontWeight: 'bold',
    color: theme.colors.text,
    marginVertical: 4,
  },
  markdownText: {
    fontSize: 14,
    lineHeight: 20,
    color: theme.colors.text,
    marginVertical: 2,
  },
  markdownBold: {
    fontSize: 14,
    fontWeight: 'bold',
    color: theme.colors.text,
    marginVertical: 2,
  },
  markdownListItem: {
    fontSize: 14,
    lineHeight: 20,
    color: theme.colors.text,
    marginVertical: 1,
    marginLeft: 10,
  },

  // Estilos para Notificações
  notificationsContent: {
    flex: 1,
    padding: 15,
  },
  notificationActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 15,
  },
  notificationActionButton: {
    flex: 1,
    marginHorizontal: 5,
  },
  notificationsList: {
    paddingBottom: 20,
  },
  notificationCard: {
    marginBottom: 10,
    borderRadius: 8,
  },
  notificationCardUnread: {
    borderLeftWidth: 4,
    borderLeftColor: theme.colors.primary,
  },
  notificationContent: {
    padding: 15,
  },
  notificationHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  notificationIcon: {
    marginRight: 12,
    marginTop: 2,
  },
  notificationTextContainer: {
    flex: 1,
  },
  notificationTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.colors.text,
    marginBottom: 4,
  },
  notificationMessage: {
    fontSize: 14,
    color: '#666',
    marginBottom: 6,
    lineHeight: 18,
  },
  notificationDate: {
    fontSize: 12,
    color: '#999',
  },
  unreadBadge: {
    width: 8,
    height: 8,
    backgroundColor: theme.colors.primary,
    marginLeft: 8,
    marginTop: 4,
  },
  emptyNotifications: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyNotificationsText: {
    fontSize: 16,
    color: '#999',
    marginTop: 16,
  },

  // Estilos para Estoque Baixo
  lowStockContent: {
    flex: 1,
    padding: 15,
  },
  lowStockList: {
    paddingBottom: 20,
  },
  emptyLowStock: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyLowStockText: {
    fontSize: 16,
    color: '#999',
    textAlign: 'center',
  },

  // Estilos Gerais
  screenContainer: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: theme.colors.background,
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: theme.colors.text,
  },

  // Estilos de Login
  loginContainer: {
    flex: 1,
  },
  loginGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  loginContent: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 30,
  },
  loginLogoContainer: {
    alignItems: 'center',
    marginBottom: 40,
  },
  loginLogo: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  loginTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFF',
    marginBottom: 5,
  },
  loginSubtitle: {
    fontSize: 16,
    color: '#FFF',
    opacity: 0.9,
  },
  loginCard: {
    backgroundColor: '#FFF',
    borderRadius: 15,
    padding: 25,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 10,
      },
      android: {
        elevation: 8,
      },
    }),
  },
  loginCardTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: theme.colors.text,
    textAlign: 'center',
    marginBottom: 25,
  },
  loginInput: {
    marginBottom: 15,
    backgroundColor: '#FFF',
  },
  passwordContainer: {
    marginBottom: 15,
  },
  loginError: {
    color: theme.colors.error,
    textAlign: 'center',
    marginBottom: 15,
    fontSize: 14,
  },
  loginButton: {
    backgroundColor: theme.colors.primary,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 10,
  },
  loginButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  loginHelpContainer: {
    alignItems: 'center',
    marginTop: 20,
  },
  loginHelpText: {
    color: theme.colors.primary,
    fontSize: 14,
  },
  loginFooter: {
    alignItems: 'center',
    marginTop: 30,
  },
  loginFooterText: {
    color: '#FFF',
    opacity: 0.8,
    fontSize: 12,
  },

  // Estilos do Header
  appHeader: {
    backgroundColor: theme.colors.primary,
    elevation: 4,
  },
  appHeaderTitle: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  notificationIcon: {
    marginRight: 5,
  },
  notificationBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: theme.colors.error,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    fontSize: 10,
  },

  // Estilos do Dashboard
  dashboardContent: {
    padding: 15,
  },
  statsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 15,
    gap: 10,
  },
  statCard: {
    backgroundColor: '#FFF',
    borderRadius: 8,
    padding: 15,
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    minWidth: width / 2 - 25,
    borderLeftWidth: 4,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  statIconContainer: {
    marginRight: 12,
  },
  statIconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  statContent: {
    flex: 1,
  },
  statTitle: {
    fontSize: 12,
    color: '#666',
    marginBottom: 2,
  },
  statValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: theme.colors.text,
  },
  alertCard: {
    marginBottom: 15,
    borderRadius: 8,
  },
  alertCardContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  alertIcon: {
    marginRight: 12,
  },
  alertTextContainer: {
    flex: 1,
  },
  alertTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 3,
  },
  alertMessage: {
    fontSize: 14,
    color: '#666',
  },
  chartCard: {
    marginBottom: 15,
    borderRadius: 8,
  },
  aiCard: {
    marginBottom: 15,
    borderRadius: 8,
  },
  aiText: {
    fontSize: 14,
    lineHeight: 20,
    color: theme.colors.text,
  },
  aiButton: {
    marginTop: 10,
  },
  noDataText: {
    textAlign: 'center',
    color: '#999',
    fontStyle: 'italic',
    marginVertical: 20,
  },

  // Estilos do Drawer
  drawerContainer: {
    flex: 1,
  },
  drawerHeader: {
    paddingTop: 50,
    paddingBottom: 20,
    paddingHorizontal: 20,
  },
  drawerUserInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  drawerAvatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  drawerUserTexts: {
    flex: 1,
  },
  drawerUserName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFF',
    marginBottom: 3,
  },
  drawerUserRole: {
    fontSize: 14,
    color: '#FFF',
    opacity: 0.9,
  },
  drawerMenu: {
    flex: 1,
    paddingTop: 10,
  },
  drawerMenuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 15,
    paddingHorizontal: 20,
  },
  drawerMenuItemText: {
    fontSize: 16,
    color: theme.colors.text,
    marginLeft: 15,
  },
  drawerDivider: {
    marginVertical: 5,
  },
  drawerFooter: {
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
  },
  drawerLogoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  drawerLogoutText: {
    fontSize: 16,
    color: theme.colors.error,
    marginLeft: 15,
  },

  // Estilos do Inventário
  inventoryContent: {
    flex: 1,
  },
  searchBar: {
    margin: 15,
    marginBottom: 10,
  },
  inventoryList: {
    padding: 15,
    paddingTop: 0,
  },
  inventoryCard: {
    marginBottom: 10,
    borderRadius: 8,
  },
  inventoryCardContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  inventoryImageContainer: {
    marginRight: 15,
  },
  inventoryImage: {
    width: 50,
    height: 50,
    borderRadius: 8,
  },
  inventoryImagePlaceholder: {
    width: 50,
    height: 50,
    borderRadius: 8,
    backgroundColor: '#F0F0F0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  inventoryInfo: {
    flex: 1,
  },
  inventoryName: {
    fontSize: 16,
    fontWeight: '500',
    color: theme.colors.text,
    marginBottom: 2,
  },
  inventoryCategory: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
  },
  inventoryStockRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  inventoryQuantity: {
    fontSize: 14,
    color: theme.colors.success,
    fontWeight: '500',
  },
  inventoryQuantityLow: {
    color: theme.colors.error,
  },
  inventoryBadge: {
    backgroundColor: theme.colors.error,
    marginLeft: 8,
  },
  inventoryPrice: {
    alignItems: 'flex-end',
    flexDirection: 'row',
    alignItems: 'center',
  },
  inventoryPriceValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.colors.text,
    marginRight: 5,
  },
  fab: {
    position: 'absolute',
    right: 15,
    bottom: 15,
    backgroundColor: theme.colors.primary,
  },

  settingsContent: {
    flex: 1,
    padding: 15,
  },
  settingsCard: {
    marginBottom: 15,
    borderRadius: 8,
  },
  settingsDivider: {
    marginVertical: 8,
  },
  userInfoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
  },
  userAvatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#F0F7F9',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  userInfoTexts: {
    flex: 1,
  },
  userName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: theme.colors.text,
    marginBottom: 2,
  },
  userRole: {
    fontSize: 14,
    color: '#666',
    marginBottom: 2,
  },
  userUsername: {
    fontSize: 12,
    color: '#999',
  },
  aboutContainer: {
    marginBottom: 20,
  },
  aboutRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  aboutLabel: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  aboutValue: {
    fontSize: 14,
    color: theme.colors.text,
  },
  aboutActions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 10,
  },
  aboutButton: {
    flex: 1,
  },
  logoutButton: {
    marginTop: 10,
  },
  settingsFooter: {
    alignItems: 'center',
    paddingVertical: 20,
    marginTop: 20,
  },
  footerText: {
    fontSize: 12,
    color: '#999',
    textAlign: 'center',
  },

  // ... resto dos estilos existentes ...

  // Estilos para Movimentações
  movementContent: {
    flex: 1,
    padding: 15,
  },
  filterContainer: {
    flexDirection: 'row',
    marginBottom: 15,
    gap: 8,
  },
  filterChip: {
    marginRight: 8,
  },
  movementsList: {
    paddingBottom: 20,
  },
  movementCard: {
    marginBottom: 10,
    borderRadius: 8,
  },
  movementContent: {
    padding: 15,
  },
  movementHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  movementInfo: {
    flex: 1,
    marginLeft: 12,
  },
  movementProductName: {
    fontSize: 16,
    fontWeight: '500',
    color: theme.colors.text,
    marginBottom: 2,
  },
  movementDate: {
    fontSize: 12,
    color: '#666',
  },
  movementQuantity: {
    alignItems: 'flex-end',
  },
  movementQuantityText: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  movementNotes: {
    fontSize: 14,
    color: '#666',
    marginTop: 8,
    fontStyle: 'italic',
  },
  emptyMovements: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 50,
  },
  emptyMovementsText: {
    fontSize: 16,
    color: '#999',
    marginTop: 16,
    textAlign: 'center',
  },

  // Estilos para Detalhes do Produto
  productDetailsContent: {
    flex: 1,
    padding: 15,
  },
  productDetailsCard: {
    marginBottom: 15,
    borderRadius: 8,
  },
  productDetailsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },
  productImageContainer: {
    marginRight: 15,
  },
  productImage: {
    width: 80,
    height: 80,
    borderRadius: 8,
  },
  productImagePlaceholder: {
    width: 80,
    height: 80,
    borderRadius: 8,
    backgroundColor: '#F0F0F0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  productHeaderInfo: {
    flex: 1,
  },
  productName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: theme.colors.text,
    marginBottom: 4,
  },
  productCategory: {
    fontSize: 16,
    color: '#666',
    marginBottom: 8,
  },
  lowStockBadge: {
    backgroundColor: '#FFE6E6',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    alignSelf: 'flex-start',
  },
  lowStockText: {
    color: '#CF6679',
    fontSize: 12,
    fontWeight: '500',
  },
  productInfo: {
    marginTop: 10,
  },
  productInfoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  productInfoLabel: {
    fontSize: 14,
    color: '#666',
  },
  productInfoValue: {
    fontSize: 14,
    fontWeight: '500',
    color: theme.colors.text,
  },
  productInfoValueLow: {
    color: '#CF6679',
  },
  productActions: {
    padding: 15,
  },
  deleteButton: {
    borderColor: '#CF6679',
  },
  editFab: {
    position: 'absolute',
    right: 15,
    bottom: 15,
    backgroundColor: theme.colors.primary,
  },
  editForm: {
    marginTop: 10,
  },
  editInput: {
    marginBottom: 15,
    backgroundColor: '#FFF',
  },
  editRow: {
    flexDirection: 'row',
    gap: 10,
  },
  editInputHalf: {
    flex: 1,
  },
  editButtons: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 10,
  },
  editButton: {
    flex: 1,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorText: {
    fontSize: 16,
    color: '#CF6679',
    textAlign: 'center',
  },

  // Estilos para Adicionar Produto
  addProductContent: {
    flex: 1,
    padding: 15,
  },
  addProductInput: {
    marginBottom: 15,
    backgroundColor: '#FFF',
  },
  addProductRow: {
    flexDirection: 'row',
    gap: 10,
  },
  addProductInputHalf: {
    flex: 1,
  },
  addProductButton: {
    marginTop: 20,
    paddingVertical: 8,
  },

  // Estilos para Relatórios
  reportsContent: {
    flex: 1,
    padding: 15,
  },
  summaryCard: {
    marginBottom: 15,
    borderRadius: 8,
  },
  summaryItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  summaryLabel: {
    fontSize: 14,
    color: '#666',
  },
  summaryValue: {
    fontSize: 14,
    fontWeight: '500',
    color: theme.colors.text,
  },

  // Estilos para Análise AI
  aiAnalysisContent: {
    flex: 1,
    padding: 15,
  },
  aiPromptCard: {
    marginBottom: 15,
    borderRadius: 8,
  },
  aiPromptInput: {
    marginBottom: 15,
    backgroundColor: '#FFF',
  },
  aiPromptButton: {
    paddingVertical: 4,
  },
  aiSuggestionsCard: {
    marginBottom: 15,
    borderRadius: 8,
  },
  suggestionButton: {
    marginBottom: 8,
  },
  aiResultCard: {
    marginBottom: 15,
    borderRadius: 8,
  },
  aiLoadingContainer: {
    alignItems: 'center',
    paddingVertical: 20,
  },

  // Estilos para Markdown
  markdownContainer: {
    flex: 1,
  },
  markdownH1: {
    fontSize: 18,
    fontWeight: 'bold',
    color: theme.colors.text,
    marginVertical: 8,
  },
  markdownH2: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.colors.text,
    marginVertical: 6,
  },
  markdownH3: {
    fontSize: 14,
    fontWeight: 'bold',
    color: theme.colors.text,
    marginVertical: 4,
  },
  markdownText: {
    fontSize: 14,
    lineHeight: 20,
    color: theme.colors.text,
    marginVertical: 2,
  },
  markdownBold: {
    fontSize: 14,
    fontWeight: 'bold',
    color: theme.colors.text,
    marginVertical: 2,
  },
  markdownListItem: {
    fontSize: 14,
    lineHeight: 20,
    color: theme.colors.text,
    marginVertical: 1,
    marginLeft: 10,
  },

  // Estilos para Notificações
  notificationsContent: {
    flex: 1,
    padding: 15,
  },
  notificationActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 15,
  },
  notificationActionButton: {
    flex: 1,
    marginHorizontal: 5,
  },
  notificationsList: {
    paddingBottom: 20,
  },
  notificationCard: {
    marginBottom: 10,
    borderRadius: 8,
  },
  notificationCardUnread: {
    borderLeftWidth: 4,
    borderLeftColor: theme.colors.primary,
  },
  notificationContent: {
    padding: 15,
  },
  notificationHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  notificationIcon: {
    marginRight: 12,
    marginTop: 2,
  },
  notificationTextContainer: {
    flex: 1,
  },
  notificationTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.colors.text,
    marginBottom: 4,
  },
  notificationMessage: {
    fontSize: 14,
    color: '#666',
    marginBottom: 6,
    lineHeight: 18,
  },
  notificationDate: {
    fontSize: 12,
    color: '#999',
  },
  unreadBadge: {
    width: 8,
    height: 8,
    backgroundColor: theme.colors.primary,
    marginLeft: 8,
    marginTop: 4,
  },
  emptyNotifications: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyNotificationsText: {
    fontSize: 16,
    color: '#999',
    marginTop: 16,
  },

  // Estilos para Estoque Baixo
  lowStockContent: {
    flex: 1,
    padding: 15,
  },
  lowStockList: {
    paddingBottom: 20,
  },
  emptyLowStock: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyLowStockText: {
    fontSize: 16,
    color: '#999',
    textAlign: 'center',
  },

  // Estilos Gerais
  screenContainer: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: theme.colors.background,
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: theme.colors.text,
  },
  
  // Estilos de Login
  loginContainer: {
    flex: 1,
  },
  loginGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  loginContent: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 30,
  },
  loginLogoContainer: {
    alignItems: 'center',
    marginBottom: 40,
  },
  loginLogo: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  loginTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFF',
    marginBottom: 5,
  },
  loginSubtitle: {
    fontSize: 16,
    color: '#FFF',
    opacity: 0.9,
  },
  loginCard: {
    backgroundColor: '#FFF',
    borderRadius: 15,
    padding: 25,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 10,
      },
      android: {
        elevation: 8,
      },
    }),
  },
  loginCardTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: theme.colors.text,
    textAlign: 'center',
    marginBottom: 25,
  },
  loginInput: {
    marginBottom: 15,
    backgroundColor: '#FFF',
  },
  passwordContainer: {
    marginBottom: 15,
  },
  loginError: {
    color: theme.colors.error,
    textAlign: 'center',
    marginBottom: 15,
    fontSize: 14,
  },
  loginButton: {
    backgroundColor: theme.colors.primary,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 10,
  },
  loginButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  loginHelpContainer: {
    alignItems: 'center',
    marginTop: 20,
  },
  loginHelpText: {
    color: theme.colors.primary,
    fontSize: 14,
  },
  loginFooter: {
    alignItems: 'center',
    marginTop: 30,
  },
  loginFooterText: {
    color: '#FFF',
    opacity: 0.8,
    fontSize: 12,
  },
  
  // Estilos do Header
  appHeader: {
    backgroundColor: theme.colors.primary,
    elevation: 4,
  },
  appHeaderTitle: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  notificationIcon: {
    marginRight: 5,
  },
  notificationBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: theme.colors.error,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    fontSize: 10,
  },
  
  // Estilos do Dashboard
  dashboardContent: {
    padding: 15,
  },
  statsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 15,
    gap: 10,
  },
  statCard: {
    backgroundColor: '#FFF',
    borderRadius: 8,
    padding: 15,
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    minWidth: width / 2 - 25,
    borderLeftWidth: 4,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  statIconContainer: {
    marginRight: 12,
  },
  statIconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  statContent: {
    flex: 1,
  },
  statTitle: {
    fontSize: 12,
    color: '#666',
    marginBottom: 2,
  },
  statValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: theme.colors.text,
  },
  alertCard: {
    marginBottom: 15,
    borderRadius: 8,
  },
  alertCardContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  alertIcon: {
    marginRight: 12,
  },
  alertTextContainer: {
    flex: 1,
  },
  alertTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 3,
  },
  alertMessage: {
    fontSize: 14,
    color: '#666',
  },
  chartCard: {
    marginBottom: 15,
    borderRadius: 8,
  },
  aiCard: {
    marginBottom: 15,
    borderRadius: 8,
  },
  aiText: {
    fontSize: 14,
    lineHeight: 20,
    color: theme.colors.text,
  },
  aiButton: {
    marginTop: 10,
  },
  noDataText: {
    textAlign: 'center',
    color: '#999',
    fontStyle: 'italic',
    marginVertical: 20,
  },
  
  // Estilos do Drawer
  drawerContainer: {
    flex: 1,
  },
  drawerHeader: {
    paddingTop: 50,
    paddingBottom: 20,
    paddingHorizontal: 20,
  },
  drawerUserInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  drawerAvatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  drawerUserTexts: {
    flex: 1,
  },
  drawerUserName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFF',
    marginBottom: 3,
  },
  drawerUserRole: {
    fontSize: 14,
    color: '#FFF',
    opacity: 0.9,
  },
  drawerMenu: {
    flex: 1,
    paddingTop: 10,
  },
  drawerMenuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 15,
    paddingHorizontal: 20,
  },
  drawerMenuItemText: {
    fontSize: 16,
    color: theme.colors.text,
    marginLeft: 15,
  },
  drawerDivider: {
    marginVertical: 5,
  },
  drawerFooter: {
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
  },
  drawerLogoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  drawerLogoutText: {
    fontSize: 16,
    color: theme.colors.error,
    marginLeft: 15,
  },
  
  // Estilos do Inventário
  inventoryContent: {
    flex: 1,
  },
  searchBar: {
    margin: 15,
    marginBottom: 10,
  },
  inventoryList: {
    padding: 15,
    paddingTop: 0,
  },
  inventoryCard: {
    marginBottom: 10,
    borderRadius: 8,
  },
  inventoryCardContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  inventoryImageContainer: {
    marginRight: 15,
  },
  inventoryImage: {
    width: 50,
    height: 50,
    borderRadius: 8,
  },
  inventoryImagePlaceholder: {
    width: 50,
    height: 50,
    borderRadius: 8,
    backgroundColor: '#F0F0F0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  inventoryInfo: {
    flex: 1,
  },
  inventoryName: {
    fontSize: 16,
    fontWeight: '500',
    color: theme.colors.text,
    marginBottom: 2,
  },
  inventoryCategory: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
  },
  inventoryStockRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  inventoryQuantity: {
    fontSize: 14,
    color: theme.colors.success,
    fontWeight: '500',
  },
  inventoryQuantityLow: {
    color: theme.colors.error,
  },
  inventoryBadge: {
    backgroundColor: theme.colors.error,
    marginLeft: 8,
  },
  inventoryPrice: {
    alignItems: 'flex-end',
    flexDirection: 'row',
    alignItems: 'center',
  },
  inventoryPriceValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.colors.text,
    marginRight: 5,
  },
  fab: {
    position: 'absolute',
    right: 15,
    bottom: 15,
    backgroundColor: theme.colors.primary,
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    padding: 20,
  },
  modalCard: {
    borderRadius: 8,
    maxHeight: '80%',
  },
  modalContent: {
    maxHeight: 400,
  },
  modalActions: {
    justifyContent: 'space-between',
    paddingHorizontal: 15,
  },
  movementFormInput: {
    marginBottom: 15,
  },
  inputLabel: {
    fontSize: 12,
    color: '#666',
    marginBottom: 5,
    fontWeight: '500',
  },
  picker: {
    borderWidth: 1,
    borderColor: '#DDD',
    borderRadius: 4,
    backgroundColor: '#FFF',
  },
  movementDetails: {
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
  },
  movementDetailText: {
    fontSize: 12,
    color: '#666',
    marginVertical: 1,
  },
  addProductCard: {
    marginBottom: 15,
    borderRadius: 8,
  },
  quickActionsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  quickActionButton: {
    flex: 1,
    minWidth: '45%',
  },
  movementItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  movementInfo: {
    flex: 1,
    marginLeft: 12,
  },
  movementProduct: {
    fontSize: 14,
    fontWeight: '500',
    color: theme.colors.text,
  },
  movementDetails: {
    fontSize: 12,
    color: '#666',
  },
  movementTime: {
    fontSize: 11,
    color: '#999',
  },
  statCardContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  customPickerContainer: {
    marginBottom: 15,
  },
  pickerButton: {
    borderRadius: 4,
    borderColor: '#DDD',
    backgroundColor: '#FFF',
  },
  pickerButtonContent: {
    justifyContent: 'flex-start',
    paddingVertical: 8,
  },
  pickerButtonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
  },
  pickerButtonText: {
    fontSize: 16,
    color: '#333',
    textAlign: 'left',
  },
  pickerButtonLabel: {
    fontSize: 16,
    marginLeft: 0,
  },
  pickerPlaceholder: {
    color: '#999',
  },

  // Novos estilos para o dashboard reorganizado
  quickActionsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 8,
  },
  
  quickActionButton: {
    flex: 1,
    minWidth: '48%',
    marginBottom: 8,
  },

  noDataContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 24,
  },

  noDataText: {
    fontSize: 14,
    color: '#666',
    marginTop: 8,
    textAlign: 'center',
  },

  // Produtos valiosos
  valuableProductItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },

  productRankContainer: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#E3F2FD',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },

  productRank: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#1976D2',
  },

  productInfoContainer: {
    flex: 1,
  },

  valuableProductName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 2,
  },

  productDetails: {
    fontSize: 12,
    color: '#666',
  },

  valuableProductValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2E7D32',
  },

  // Categorias
  categoryItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    marginBottom: 8,
  },

  categoryInfo: {
    flex: 1,
    marginRight: 12,
  },

  categoryName: {
    fontSize: 14,
    fontWeight: '500',
    color: '#333',
  },

  categoryCount: {
    fontSize: 12,
    color: '#666',
  },

  categoryBar: {
    width: 100,
    height: 8,
    backgroundColor: '#F0F0F0',
    borderRadius: 4,
    overflow: 'hidden',
  },

  categoryBarFill: {
    height: '100%',
    borderRadius: 4,
  },

  // Loading states melhorados
  aiLoadingContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 32,
  },

  loadingText: {
    fontSize: 14,
    color: '#666',
    marginTop: 12,
    textAlign: 'center',
  },

  loadingSubtext: {
    fontSize: 12,
    color: '#999',
    marginTop: 4,
    textAlign: 'center',
  },

  // Empty states
  emptyAiContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 32,
  },

  emptyAiText: {
    fontSize: 14,
    color: '#666',
    marginTop: 8,
    textAlign: 'center',
  },

  // Cards melhorados
  chartCard: {
    marginVertical: 4,
    elevation: 2,
    borderRadius: 12,
  },

  statCard: {
    flex: 1,
    marginHorizontal: 4,
    marginVertical: 4,
    elevation: 2,
    borderRadius: 12,
    borderLeftWidth: 4,
  },

  aiCard: {
    elevation: 3,
    borderRadius: 12,
    backgroundColor: '#FAFAFA',
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },

  alertCard: {
    elevation: 2,
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#FF9800',
  },

});
