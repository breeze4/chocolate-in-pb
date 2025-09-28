import * as React from 'react';
import { createRoot } from 'react-dom/client';

// Simple component without complex imports for now
export const ComponentB: React.FC = () => {
  return React.createElement('div', { style: { padding: '2rem', background: '#f8fafc' } },
    React.createElement('h1', { style: { color: '#1e293b' } }, 'Component B - React Application'),
    React.createElement('p', { style: { color: '#64748b' } }, 'This is Component B demonstrating the micro-frontend system.'),
    React.createElement('div', {
      style: {
        background: 'linear-gradient(45deg, #f59e0b, #d97706)',
        color: 'white',
        padding: '2rem',
        borderRadius: '12px',
        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
        marginTop: '2rem'
      }
    },
      React.createElement('h3', { style: { margin: '0 0 1rem 0' } }, 'Component B Successfully Loaded!'),
      React.createElement('p', { style: { margin: '0.5rem 0' } }, 'Dynamic React component loading is working perfectly.'),
      React.createElement('button', {
        onClick: () => console.log('Button clicked in Component B!'),
        style: {
          background: 'rgba(255,255,255,0.2)',
          border: '1px solid rgba(255,255,255,0.3)',
          color: 'white',
          padding: '0.75rem 1.5rem',
          borderRadius: '6px',
          cursor: 'pointer'
        }
      }, 'Test Button B')
    )
  );
};

// Mount function for Angular integration
export const mount = (element: HTMLElement, services: any): (() => void) => {
  const root = createRoot(element);
  root.render(React.createElement(ComponentB));
  return () => root.unmount();
};

export default ComponentB;