import * as React from 'react';
import { createRoot } from 'react-dom/client';

// Simple component without complex imports for now
export const ComponentA: React.FC = () => {
  return React.createElement('div', { style: { padding: '2rem' } },
    React.createElement('h1', null, 'Component A - React Application'),
    React.createElement('p', null, 'This is Component A loaded dynamically inside the Angular shell.'),
    React.createElement('div', {
      style: {
        background: 'linear-gradient(45deg, #3b82f6, #8b5cf6)',
        color: 'white',
        padding: '1.5rem',
        borderRadius: '8px',
        textAlign: 'center',
        marginTop: '2rem'
      }
    },
      React.createElement('h3', null, 'React Component Successfully Loaded!'),
      React.createElement('p', null, 'This proves the micro-frontend system is working.'),
      React.createElement('button', {
        onClick: () => console.log('Button clicked in Component A!'),
        style: {
          background: 'rgba(255,255,255,0.2)',
          border: 'none',
          color: 'white',
          padding: '0.5rem 1rem',
          borderRadius: '4px',
          cursor: 'pointer'
        }
      }, 'Test Button')
    )
  );
};

// Mount function for Angular integration
export const mount = (element: HTMLElement, services: any): (() => void) => {
  const root = createRoot(element);
  root.render(React.createElement(ComponentA));
  return () => root.unmount();
};

export default ComponentA;