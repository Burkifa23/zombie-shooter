import React from 'react';

const WebGLError = ({ error }) => {
    return (
        <div style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            backgroundColor: '#1a1a1a',
            color: 'white',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '2rem',
            textAlign: 'center',
            fontFamily: 'sans-serif'
        }}>
            <h1 style={{ color: '#ff4444', marginBottom: '1rem' }}>Graphics Error</h1>
            <p style={{ fontSize: '1.2rem', marginBottom: '2rem' }}>
                Your browser or device does not support WebGL, which is required for this 3D game.
            </p>
            <div style={{
                backgroundColor: '#333',
                padding: '1rem',
                borderRadius: '4px',
                maxWidth: '800px',
                overflow: 'auto',
                fontFamily: 'monospace',
                textAlign: 'left'
            }}>
                {error || "Unknown WebGL Error"}
            </div>
        </div>
    );
};

export default WebGLError;
