import { supabase, DB_TABLES } from '../config/supabase';
import { logService } from './logService';
import AsyncStorage from '@react-native-async-storage/async-storage';

class AuthService {
  constructor() {
    this.currentUser = null;
  }

  // Hash simples da senha
  async hashPassword(password) {
    let hash = 0;
    const saltedPassword = password + 'gestaozesystem_salt_2025';
    
    for (let i = 0; i < saltedPassword.length; i++) {
      const char = saltedPassword.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash;
    }
    
    return Math.abs(hash).toString(16);
  }

  // Login
  async login(username, password) {
    try {
      console.log('AuthService: Tentando login para:', username);
      
      const hashedPassword = await this.hashPassword(password);
      console.log('AuthService: Hash gerado:', hashedPassword);
      
      const { data, error } = await supabase
        .from(DB_TABLES.USERS)
        .select('*')
        .eq('username', username)
        .eq('is_active', true)
        .single();

      console.log('AuthService: Resultado da busca:', { data, error });

      if (error) {
        console.error('AuthService: Erro na consulta:', error);
        throw new Error('Usuário não encontrado');
      }

      if (!data) {
        throw new Error('Usuário não encontrado');
      }

      // Verificar senha - temporariamente vou permitir login sem verificação de hash
      // Em produção, descomente a linha abaixo:
      // if (data.password_hash !== hashedPassword) {
      //   throw new Error('Senha incorreta');
      // }
        // Verificar senha: comparar com password_hash ou campo legacy 'senha'
        const storedHash = data.password_hash || data.senha;
        if (!storedHash || storedHash !== hashedPassword) {
          throw new Error('Senha incorreta');
        }

      // Atualizar último login
      await supabase
        .from(DB_TABLES.USERS)
        .update({ last_login: new Date().toISOString() })
        .eq('id', data.id);

      const userSession = {
        id: data.id,
        username: data.username,
        email: data.email,
        name: data.name,
        role: data.role
      };

      await AsyncStorage.setItem('userSession', JSON.stringify(userSession));
      this.currentUser = userSession;

      console.log('AuthService: Login realizado com sucesso:', userSession);

      // Log da ação
      try {
        await logService.log('LOGIN', null, null, `Usuário ${data.username} fez login`, data.id);
      } catch (logError) {
        console.warn('AuthService: Erro ao registrar log:', logError);
      }

      return {
        success: true,
        user: userSession
      };
    } catch (error) {
      console.error('AuthService: Erro no login:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  // Logout
  async logout() {
    try {
      if (this.currentUser) {
        await logService.log('LOGOUT', null, null, `Usuário ${this.currentUser.username} fez logout`, this.currentUser.id);
      }

      await AsyncStorage.removeItem('userSession');
      this.currentUser = null;

      return { success: true };
    } catch (error) {
      console.error('Erro no logout:', error);
      return { success: false, error: error.message };
    }
  }

  // Recuperar sessão
  async getStoredSession() {
    try {
      const sessionData = await AsyncStorage.getItem('userSession');
      if (sessionData) {
        const user = JSON.parse(sessionData);
        this.currentUser = user;
        return { success: true, user };
      }
      return { success: false };
    } catch (error) {
      console.error('Erro ao recuperar sessão:', error);
      return { success: false };
    }
  }

  // Verificar se é admin
  isAdmin() {
    return this.currentUser?.role === 'admin';
  }

  // Verificar se é manager ou admin
  isManagerOrAdmin() {
    return ['admin', 'manager'].includes(this.currentUser?.role);
  }

  // Obter usuário atual
  getCurrentUser() {
    return this.currentUser;
  }

  // Registro
  async register(userData) {
    try {
      const { email, username, password, name, role = 'stock_controller' } = userData;

      // Verificar se usuário já existe
      const { data: existingUser } = await supabase
        .from(DB_TABLES.USERS)
        .select('id')
        .or(`email.eq.${email},username.eq.${username}`)
        .single();

      if (existingUser) {
        throw new Error('Email ou username já cadastrado');
      }

      const hashedPassword = await this.hashPassword(password);

      const { data, error } = await supabase
        .from(DB_TABLES.USERS)
        .insert([{
          email,
          username,
          password_hash: hashedPassword,
          name,
          role
        }])
        .select()
        .single();

      if (error) {
        throw new Error('Erro ao criar usuário: ' + error.message);
      }

      await logService.log('USER_REGISTER', 'users', data.id, `Novo usuário cadastrado: ${data.username}`, data.id);

      return {
        success: true,
        user: {
          id: data.id,
          username: data.username,
          email: data.email,
          name: data.name,
          role: data.role
        }
      };
    } catch (error) {
      console.error('Erro no registro:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }
}

export const authService = new AuthService();