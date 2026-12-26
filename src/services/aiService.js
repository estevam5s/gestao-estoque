import axios from 'axios';
import { GEMINI_API_KEY } from '../constants/mockData';

// Gerar análise baseada em dados do estoque
export const generateStockAnalysis = (products = [], movements = []) => {
  try {
    const totalProducts = products.length;
    const lowStockProducts = products.filter(p => p.current_stock <= p.min_stock);
    const totalValue = products.reduce((sum, p) => sum + (p.current_stock * (p.sale_price || 0)), 0);
    
    // Análise de categorias
    const categoryAnalysis = {};
    products.forEach(product => {
      if (!categoryAnalysis[product.category]) {
        categoryAnalysis[product.category] = {
          count: 0,
          totalValue: 0,
          lowStock: 0
        };
      }
      categoryAnalysis[product.category].count++;
      categoryAnalysis[product.category].totalValue += (product.current_stock * (product.sale_price || 0));
      if (product.current_stock <= product.min_stock) {
        categoryAnalysis[product.category].lowStock++;
      }
    });

    let analysis = `# 📊 Análise Inteligente do Estoque - ${new Date().toLocaleDateString()}\n\n`;
    
    // Visão geral
    analysis += `## 🎯 Visão Geral\n`;
    analysis += `- **Total de produtos:** ${totalProducts}\n`;
    analysis += `- **Valor total do estoque:** R$ ${totalValue.toFixed(2)}\n`;
    analysis += `- **Produtos com estoque baixo:** ${lowStockProducts.length}\n\n`;

    // Alertas críticos
    if (lowStockProducts.length > 0) {
      analysis += `## 🚨 Alertas Críticos\n`;
      analysis += `**${lowStockProducts.length} produto(s) precisam de reposição urgente:**\n`;
      lowStockProducts.slice(0, 5).forEach(product => {
        analysis += `- **${product.name}**: ${product.current_stock} ${product.unit} (mín: ${product.min_stock})\n`;
      });
      analysis += `\n`;
    }

    // Insights por categoria
    analysis += `## 📈 Análise por Categoria\n`;
    Object.entries(categoryAnalysis).forEach(([category, data]) => {
      const categoryName = getCategoryName(category);
      analysis += `### ${categoryName}\n`;
      analysis += `- Produtos: ${data.count}\n`;
      analysis += `- Valor: R$ ${data.totalValue.toFixed(2)}\n`;
      if (data.lowStock > 0) {
        analysis += `- ⚠️ ${data.lowStock} produto(s) com estoque baixo\n`;
      }
      analysis += `\n`;
    });

    // Recomendações inteligentes
    analysis += `## 💡 Recomendações Inteligentes\n`;
    
    if (lowStockProducts.length > 0) {
      analysis += `### 📦 Reposição Urgente\n`;
      analysis += `Priorize a reposição dos seguintes itens:\n`;
      lowStockProducts.slice(0, 3).forEach(product => {
        const suggestedQuantity = Math.max(product.min_stock * 2, product.max_stock || product.min_stock * 3);
        analysis += `- **${product.name}**: Sugestão de compra: ${suggestedQuantity} ${product.unit}\n`;
      });
      analysis += `\n`;
    }

    analysis += `### 📊 Otimização de Estoque\n`;
    if (totalValue > 50000) {
      analysis += `- Seu estoque tem alto valor (R$ ${totalValue.toFixed(2)}). Considere estratégias de rotatividade.\n`;
    }
    
    const mostValuableCategory = Object.entries(categoryAnalysis)
      .sort((a, b) => b[1].totalValue - a[1].totalValue)[0];
    
    if (mostValuableCategory) {
      analysis += `- A categoria "${getCategoryName(mostValuableCategory[0])}" representa seu maior investimento.\n`;
    }

    analysis += `\n### 🎯 Próximos Passos\n`;
    analysis += `1. **Reposição imediata** dos ${lowStockProducts.length} produtos em falta\n`;
    analysis += `2. **Revisar** fornecedores para melhores preços\n`;
    analysis += `3. **Monitorar** tendências de consumo\n`;
    analysis += `4. **Ajustar** níveis mínimos conforme demanda\n\n`;

    analysis += `---\n`;
    analysis += `*Análise gerada automaticamente em ${new Date().toLocaleString()}*`;

    return analysis;
  } catch (error) {
    console.error('Erro ao gerar análise:', error);
    return `# ❌ Erro na Análise\n\nNão foi possível gerar a análise automática. Tente novamente mais tarde.`;
  }
};

const getCategoryName = (category) => {
  const names = {
    'almoco_janta': 'Almoço/Janta',
    'bebida': 'Bebidas',
    'petiscos': 'Petiscos',
    'itens_cozinha': 'Itens da Cozinha',
    'produtos_limpeza': 'Produtos de Limpeza',
    'produtos_caixa_balcao': 'Produtos do Caixa/Balcão'
  };
  return names[category] || category;
};

export const consultAI = async (prompt) => {
  try {
    const response = await axios.post(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash-latest:generateContent?key=${GEMINI_API_KEY}`,
      {
        contents: [
          {
            parts: [
              {
                text: prompt
              }
            ]
          }
        ],
        generationConfig: {
          temperature: 0.7,
          topK: 40,
          topP: 0.95,
          maxOutputTokens: 2048,
        },
        safetySettings: [
          {
            category: "HARM_CATEGORY_HARASSMENT",
            threshold: "BLOCK_MEDIUM_AND_ABOVE"
          },
          {
            category: "HARM_CATEGORY_HATE_SPEECH",
            threshold: "BLOCK_MEDIUM_AND_ABOVE"
          },
          {
            category: "HARM_CATEGORY_SEXUALLY_EXPLICIT",
            threshold: "BLOCK_MEDIUM_AND_ABOVE"
          },
          {
            category: "HARM_CATEGORY_DANGEROUS_CONTENT",
            threshold: "BLOCK_MEDIUM_AND_ABOVE"
          }
        ]
      },
      {
        headers: {
          'Content-Type': 'application/json',
        }
      }
    );
    
    if (response.data && response.data.candidates && response.data.candidates.length > 0) {
      const aiResponse = response.data.candidates[0].content.parts[0].text;
      return aiResponse;
    } else {
      console.log('Resposta da API:', response.data);
      return 'A IA não conseguiu gerar uma resposta adequada para sua consulta.';
    }
  } catch (error) {
    console.error('Erro ao consultar IA:', error);
    
    if (error.response?.status === 400) {
      return 'Erro na solicitação. Por favor, tente novamente com uma pergunta diferente.';
    } else if (error.response?.status === 403) {
      return 'Chave da API inválida ou sem permissão. Verifique a configuração da API.';
    } else if (error.response?.status === 429) {
      return 'Limite de requisições excedido. Tente novamente em alguns minutos.';
    } else {
      return 'Não foi possível obter uma resposta da IA neste momento. Verifique sua conexão com a internet.';
    }
  }
};