// src/pages/Orders.jsx
import React from 'react';

const Orders = () => {
  const previousOrders = [
    { id: '#DS-101', date: 'Jan 24', flavor: 'Strawberry Sprinkles 🍓', price: '₹120' },
    { id: '#DS-098', date: 'Jan 20', flavor: 'Double Choco-Fudge 🍫', price: '₹150' },
    { id: '#DS-085', date: 'Jan 15', flavor: 'Minty Magic 🌿', price: '₹110' },
  ];

  return (
    <div style={{ 
      paddingTop: '120px', 
      textAlign: 'center', 
      fontFamily: "'Luckiest Guy', system-ui", 
      color: '#ff69b4',
      position: 'relative',
      zIndex: 1 // Sits behind the Ballpit
    }}>
      <h1 style={{ fontSize: '3rem', textShadow: '2px 2px #fff' }}>My Previous Scoops 🎀</h1>
      
      <div style={{ 
        maxWidth: '600px', 
        margin: '40px auto', 
        background: 'rgba(255, 255, 255, 0.7)', 
        borderRadius: '30px', 
        padding: '20px',
        boxShadow: '0 8px 32px rgba(255, 143, 236, 0.3)'
      }}>
        {previousOrders.map((order) => (
          <div key={order.id} style={{ 
            display: 'flex', 
            justifyContent: 'space-between', 
            padding: '15px', 
            borderBottom: '2px dashed #ff8fec',
            fontSize: '1.2rem'
          }}>
            <span>{order.flavor}</span>
            <span style={{ color: '#8a2be2' }}>{order.price}</span>
          </div>
        ))}
      </div>
      
      <p style={{ marginTop: '20px', color: '#8a2be2' }}>Want more? Head back to Home! 🏠</p>
    </div>
  );
};

export default Orders;