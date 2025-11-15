import React, { useState, useEffect } from 'react';
import { io } from 'socket.io-client';

function App() {
  const [data, setData] = useState({
    connected: false,
    activity: 'Sin datos',
    bpm: 0,
    spo2: 0,
    falls: 0,
    fallAlert: false
  });

  useEffect(() => {
    console.log('Conectando al backend...');
    const socket = io('http://localhost:3001');

    socket.on('connect', () => {
      console.log('Conectado');
      setData(prev => ({ ...prev, connected: true }));
    });

    socket.on('disconnect', () => {
      setData(prev => ({ ...prev, connected: false }));
    });

    socket.on('mqtt-data', (msg) => {
      console.log('Datos:', msg);
      
      if (msg.topic.includes('health')) {
        setData(prev => ({ 
          ...prev, 
          bpm: msg.data.bpm || 0, 
          spo2: msg.data.spo2 || 0
        }));
      }
      
      if (msg.topic.includes('activity')) {
        setData(prev => ({ 
          ...prev, 
          activity: msg.data.activity || 'idle'
        }));
      }
      
      if (msg.topic.includes('fall')) {
        const isFall = msg.data.fall_detected;
        if (isFall) {
          setData(prev => ({ ...prev, fallAlert: true }));
          setTimeout(() => {
            setData(prev => ({ ...prev, fallAlert: false }));
          }, 5000);
        }
        setData(prev => ({ 
          ...prev, 
          falls: msg.data.fall_count || 0
        }));
      }
    });

    return () => socket.close();
  }, []);

  const getActivityInfo = (act) => {
    const activities = {
      walking: { text: 'CAMINANDO', emoji: '🚶', color: '#3b82f6' },
      running: { text: 'CORRIENDO', emoji: '🏃', color: '#ef4444' },
      idle: { text: 'QUIETO', emoji: '🧍', color: '#64748b' }
    };
    return activities[act] || { text: act.toUpperCase(), emoji: '❓', color: '#64748b' };
  };

  const activityInfo = getActivityInfo(data.activity);

  return React.createElement(
    'div',
    { style: styles.container },
    
    // Alerta de caída
    data.fallAlert && React.createElement(
      'div',
      { style: styles.fallAlert },
      React.createElement('div', { style: styles.fallAlertIcon }, '🚨'),
      React.createElement('div', null,
        React.createElement('div', { style: styles.fallAlertTitle }, '¡CAÍDA DETECTADA!'),
        React.createElement('div', { style: styles.fallAlertText }, 'Verificar estado del usuario inmediatamente')
      )
    ),

    // Header con logos
    React.createElement(
      'div',
      { style: styles.header },
      React.createElement('img', { 
        src: '/logo.png', 
        alt: 'Logo',
        style: styles.logoSmall,
        onError: (e) => { e.target.style.display = 'none'; }
      }),
      React.createElement(
        'div',
        { style: styles.headerCenter },
        React.createElement('h1', { style: styles.title }, 'Monitor de Caídas'),
        React.createElement('p', { style: styles.subtitle }, 'Sistema ESP32-S3')
      ),
      React.createElement(
        'div',
        { style: styles.statusBadge },
        React.createElement('span', {
          style: {
            ...styles.statusDot,
            backgroundColor: data.connected ? '#10b981' : '#ef4444'
          }
        }),
        React.createElement('span', { style: styles.statusText }, data.connected ? 'Conectado' : 'Desconectado')
      )
    ),

    // Actividad principal
    React.createElement(
      'div',
      { style: { ...styles.mainCard, borderLeft: `6px solid ${activityInfo.color}` } },
      React.createElement('div', { style: styles.activityEmoji }, activityInfo.emoji),
      React.createElement('div', { style: styles.activityLabel }, 'ACTIVIDAD ACTUAL'),
      React.createElement('div', { style: { ...styles.activityValue, color: activityInfo.color } }, activityInfo.text)
    ),

    // Grid de datos
    React.createElement(
      'div',
      { style: styles.grid },
      
      // BPM
      React.createElement(
        'div',
        { style: { ...styles.card, borderTop: '4px solid #ef4444' } },
        React.createElement('div', { style: styles.cardIcon }, '❤️'),
        React.createElement('div', { style: styles.cardLabel }, 'Ritmo Cardíaco'),
        React.createElement('div', { style: styles.cardValue }, data.bpm),
        React.createElement('div', { style: styles.cardUnit }, 'BPM')
      ),

      // SpO2
      React.createElement(
        'div',
        { style: { ...styles.card, borderTop: '4px solid #3b82f6' } },
        React.createElement('div', { style: styles.cardIcon }, '🫁'),
        React.createElement('div', { style: styles.cardLabel }, 'Saturación'),
        React.createElement('div', { style: styles.cardValue }, data.spo2),
        React.createElement('div', { style: styles.cardUnit }, '%')
      ),

      // Caídas
      React.createElement(
        'div',
        { style: { 
          ...styles.card, 
          backgroundColor: data.falls > 0 ? '#fee2e2' : 'white',
          borderTop: '4px solid #f59e0b'
        } },
        React.createElement('div', { style: styles.cardIcon }, '⚠️'),
        React.createElement('div', { style: styles.cardLabel }, 'Total Caídas'),
        React.createElement('div', { style: styles.cardValue }, data.falls),
        React.createElement('div', { style: styles.cardUnit }, 'eventos')
      ),

      // Estado
      React.createElement(
        'div',
        { style: { ...styles.card, borderTop: '4px solid #10b981' } },
        React.createElement('div', { style: styles.cardIcon }, '📊'),
        React.createElement('div', { style: styles.cardLabel }, 'Estado Sistema'),
        React.createElement('div', { style: { ...styles.cardValue, fontSize: '28px' } }, data.connected ? '✓' : '✗'),
        React.createElement('div', { style: styles.cardUnit }, data.connected ? 'Operativo' : 'Offline')
      )
    ),

    // Footer con logo
    React.createElement(
      'div',
      { style: styles.footer },
      React.createElement('img', { 
        src: '/logo.png', 
        alt: 'Universidad de Ibagué',
        style: styles.logoFooter,
        onError: (e) => { e.target.style.display = 'none'; }
      }),
      React.createElement('p', { style: styles.footerText }, 'Universidad de Ibagué'),
      React.createElement('p', { style: styles.footerSubtext }, 'Proyecto de Monitoreo de Caídas - 2025 Electromedicina')
    )
  );
}

const styles = {
  container: {
    minHeight: '100vh',
    background: 'linear-gradient(135deg, #1e3a8a 0%, #3b82f6 50%, #60a5fa 100%)',
    padding: '15px',
    fontFamily: 'system-ui, -apple-system, sans-serif',
    maxWidth: '1200px',
    margin: '0 auto',
  },
  fallAlert: {
    backgroundColor: '#dc2626',
    color: 'white',
    padding: '20px',
    borderRadius: '16px',
    marginBottom: '20px',
    display: 'flex',
    alignItems: 'center',
    gap: '15px',
    boxShadow: '0 8px 30px rgba(220, 38, 38, 0.4)',
    animation: 'pulse 1s infinite',
  },
  fallAlertIcon: {
    fontSize: '40px',
  },
  fallAlertTitle: {
    fontSize: '24px',
    fontWeight: 'bold',
    marginBottom: '5px',
  },
  fallAlertText: {
    fontSize: '14px',
    opacity: 0.9,
  },
  header: {
    backgroundColor: 'rgba(255,255,255,0.95)',
    borderRadius: '20px',
    padding: '20px',
    marginBottom: '20px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: '15px',
    boxShadow: '0 8px 30px rgba(0,0,0,0.12)',
    flexWrap: 'wrap',
  },
  logoSmall: {
    height: '60px',
    width: 'auto',
    objectFit: 'contain',
  },
  headerCenter: {
    flex: 1,
    textAlign: 'center',
    minWidth: '200px',
  },
  title: {
    color: '#1e293b',
    fontSize: '28px',
    fontWeight: 'bold',
    margin: '0 0 5px 0',
  },
  subtitle: {
    color: '#64748b',
    fontSize: '14px',
    margin: 0,
  },
  statusBadge: {
    backgroundColor: '#f1f5f9',
    padding: '10px 20px',
    borderRadius: '25px',
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    border: '2px solid #e2e8f0',
  },
  statusDot: {
    width: '12px',
    height: '12px',
    borderRadius: '50%',
    boxShadow: '0 0 10px currentColor',
  },
  statusText: {
    color: '#1e293b',
    fontSize: '14px',
    fontWeight: '600',
  },
  mainCard: {
    backgroundColor: 'white',
    borderRadius: '20px',
    padding: '30px',
    textAlign: 'center',
    marginBottom: '20px',
    boxShadow: '0 10px 40px rgba(0,0,0,0.15)',
  },
  activityEmoji: {
    fontSize: '64px',
    marginBottom: '15px',
  },
  activityLabel: {
    fontSize: '14px',
    color: '#64748b',
    marginBottom: '10px',
    fontWeight: '600',
    letterSpacing: '1px',
  },
  activityValue: {
    fontSize: '42px',
    fontWeight: 'bold',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
    gap: '15px',
    marginBottom: '20px',
  },
  card: {
    backgroundColor: 'white',
    borderRadius: '16px',
    padding: '20px',
    textAlign: 'center',
    boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
    transition: 'transform 0.2s',
  },
  cardIcon: {
    fontSize: '36px',
    marginBottom: '10px',
  },
  cardLabel: {
    fontSize: '12px',
    color: '#64748b',
    marginBottom: '8px',
    fontWeight: '600',
  },
  cardValue: {
    fontSize: '32px',
    fontWeight: 'bold',
    color: '#1e293b',
    marginBottom: '5px',
  },
  cardUnit: {
    fontSize: '11px',
    color: '#94a3b8',
    fontWeight: '500',
  },
  footer: {
    backgroundColor: 'rgba(255,255,255,0.95)',
    borderRadius: '20px',
    padding: '25px',
    textAlign: 'center',
    boxShadow: '0 8px 30px rgba(0,0,0,0.12)',
  },
  logoFooter: {
    height: '80px',
    width: 'auto',
    marginBottom: '15px',
    objectFit: 'contain',
  },
  footerText: {
    color: '#1e293b',
    fontSize: '16px',
    fontWeight: 'bold',
    margin: '0 0 5px 0',
  },
  footerSubtext: {
    color: '#64748b',
    fontSize: '13px',
    margin: 0,
  },
};

export default App;