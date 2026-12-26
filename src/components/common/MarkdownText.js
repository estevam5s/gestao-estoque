import React from 'react';
import { Text, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { styles } from '../../styles/styles';
import { theme } from '../../constants/theme';

export const MarkdownText = ({ text }) => {
  if (!text) return null;

  // Função avançada para renderizar markdown com melhor estilização
  const renderMarkdown = (text) => {
    const lines = text.split('\n');
    const elements = [];
    let listIndex = 0;
    
    lines.forEach((line, index) => {
      const trimmedLine = line.trim();
      
      if (trimmedLine === '') {
        elements.push(<View key={index} style={{ height: 12 }} />);
      } else if (trimmedLine.startsWith('# ')) {
        const title = trimmedLine.substring(2);
        elements.push(
          <View key={index} style={{
            flexDirection: 'row',
            alignItems: 'center',
            marginVertical: 16,
            paddingBottom: 8,
            borderBottomWidth: 2,
            borderBottomColor: theme.colors.primary + '30'
          }}>
            {getEmojiIcon(title) && (
              <Text style={{ fontSize: 24, marginRight: 8 }}>
                {getEmojiIcon(title)}
              </Text>
            )}
            <Text style={[
              styles.markdownH1,
              {
                fontSize: 20,
                fontWeight: '700',
                color: theme.colors.primary,
                flex: 1
              }
            ]}>
              {title.replace(/^[\u{1F600}-\u{1F64F}]|[\u{1F300}-\u{1F5FF}]|[\u{1F680}-\u{1F6FF}]|[\u{1F1E0}-\u{1F1FF}]|[\u{2600}-\u{26FF}]|[\u{2700}-\u{27BF}]/gu, '').trim()}
            </Text>
          </View>
        );
      } else if (trimmedLine.startsWith('## ')) {
        const subtitle = trimmedLine.substring(3);
        elements.push(
          <View key={index} style={{
            flexDirection: 'row',
            alignItems: 'center',
            marginVertical: 12,
            paddingLeft: 8,
            borderLeftWidth: 4,
            borderLeftColor: theme.colors.primary + '50'
          }}>
            {getEmojiIcon(subtitle) && (
              <Text style={{ fontSize: 18, marginRight: 6 }}>
                {getEmojiIcon(subtitle)}
              </Text>
            )}
            <Text style={[
              styles.markdownH2,
              {
                fontSize: 16,
                fontWeight: '600',
                color: '#1E293B',
                flex: 1
              }
            ]}>
              {subtitle.replace(/^[\u{1F600}-\u{1F64F}]|[\u{1F300}-\u{1F5FF}]|[\u{1F680}-\u{1F6FF}]|[\u{1F1E0}-\u{1F1FF}]|[\u{2600}-\u{26FF}]|[\u{2700}-\u{27BF}]/gu, '').trim()}
            </Text>
          </View>
        );
      } else if (trimmedLine.startsWith('### ')) {
        const subheading = trimmedLine.substring(4);
        elements.push(
          <Text key={index} style={[
            styles.markdownH3,
            {
              fontSize: 15,
              fontWeight: '600',
              color: '#374151',
              marginVertical: 8,
              paddingLeft: 4
            }
          ]}>
            {subheading}
          </Text>
        );
      } else if (trimmedLine.match(/^\d+\./)) {
        listIndex++;
        const listText = trimmedLine.replace(/^\d+\.\s*/, '');
        elements.push(
          <View key={index} style={{
            flexDirection: 'row',
            alignItems: 'flex-start',
            marginVertical: 4,
            paddingLeft: 16
          }}>
            <View style={{
              backgroundColor: theme.colors.primary + '20',
              borderRadius: 10,
              minWidth: 20,
              height: 20,
              justifyContent: 'center',
              alignItems: 'center',
              marginRight: 8,
              marginTop: 2
            }}>
              <Text style={{
                fontSize: 12,
                fontWeight: '600',
                color: theme.colors.primary
              }}>
                {listIndex}
              </Text>
            </View>
            <Text style={[
              styles.markdownListItem,
              {
                fontSize: 14,
                color: '#374151',
                lineHeight: 20,
                flex: 1
              }
            ]}>
              {listText}
            </Text>
          </View>
        );
      } else if (trimmedLine.startsWith('- ') || trimmedLine.startsWith('* ')) {
        const listText = trimmedLine.substring(2);
        elements.push(
          <View key={index} style={{
            flexDirection: 'row',
            alignItems: 'flex-start',
            marginVertical: 4,
            paddingLeft: 16
          }}>
            <MaterialCommunityIcons 
              name="circle-small" 
              size={20} 
              color={theme.colors.primary}
              style={{ marginTop: 2, marginRight: 4 }}
            />
            <Text style={[
              styles.markdownListItem,
              {
                fontSize: 14,
                color: '#374151',
                lineHeight: 20,
                flex: 1
              }
            ]}>
              {listText}
            </Text>
          </View>
        );
      } else if (trimmedLine.startsWith('**') && trimmedLine.endsWith('**')) {
        const boldText = trimmedLine.substring(2, trimmedLine.length - 2);
        elements.push(
          <Text key={index} style={[
            styles.markdownBold,
            {
              fontSize: 14,
              fontWeight: '700',
              color: '#1E293B',
              marginVertical: 6,
              paddingHorizontal: 8,
              paddingVertical: 4,
              backgroundColor: theme.colors.primary + '10',
              borderRadius: 6
            }
          ]}>
            {boldText}
          </Text>
        );
      } else if (trimmedLine.startsWith('> ')) {
        // Blockquote/nota
        const quoteText = trimmedLine.substring(2);
        elements.push(
          <View key={index} style={{
            backgroundColor: '#F8FAFC',
            borderLeftWidth: 4,
            borderLeftColor: theme.colors.primary,
            paddingHorizontal: 12,
            paddingVertical: 8,
            marginVertical: 6,
            borderRadius: 4
          }}>
            <Text style={{
              fontSize: 14,
              fontStyle: 'italic',
              color: '#475569',
              lineHeight: 18
            }}>
              {quoteText}
            </Text>
          </View>
        );
      } else {
        // Renderizar texto com formatação inline
        const formattedText = renderInlineFormatting(trimmedLine);
        elements.push(
          <Text key={index} style={[
            styles.markdownText,
            {
              fontSize: 14,
              color: '#374151',
              lineHeight: 20,
              marginVertical: 4,
              textAlign: 'left'
            }
          ]}>
            {formattedText}
          </Text>
        );
      }
    });
    
    return elements;
  };
  
  // Função para renderizar formatação inline (negrito, itálico, etc.)
  const renderInlineFormatting = (text) => {
    // Simples renderização de negrito inline **texto**
    return text.replace(/\*\*(.*?)\*\*/g, (match, content) => content);
  };
  
  // Função para extrair emojis do início do texto
  const getEmojiIcon = (text) => {
    const emojiMatch = text.match(/^[\u{1F600}-\u{1F64F}]|[\u{1F300}-\u{1F5FF}]|[\u{1F680}-\u{1F6FF}]|[\u{1F1E0}-\u{1F1FF}]|[\u{2600}-\u{26FF}]|[\u{2700}-\u{27BF}]/u);
    return emojiMatch ? emojiMatch[0] : null;
  };

  return (
    <View style={[
      styles.markdownContainer,
      {
        backgroundColor: 'transparent',
        padding: 0
      }
    ]}>
      {renderMarkdown(text)}
    </View>
  );
};