import React from 'react';

const HUD = ({ health, score, wave, gameOver, onRestart }) => {
    return (
        <>
            {/* Reticle - Always center */}
            <div style={{
                position: 'absolute',
                top: '50%',
                left: '50%',
                width: '10px',
                height: '10px',
                backgroundColor: 'rgba(255, 255, 255, 0.8)',
                borderRadius: '50%',
                transform: 'translate(-50%, -50%)',
                pointerEvents: 'none',
                zIndex: 10
            }} />

            {/* Stats Overlay */}
            <div style={{
                position: 'absolute',
                top: '20px',
                left: '20px',
                color: 'white',
                fontFamily: 'Arial, sans-serif',
                fontSize: '20px',
                textShadow: '2px 2px 2px black',
                pointerEvents: 'none'
            }}>
                <div>Health: {health}%</div>
                <div style={{ width: '200px', height: '20px', backgroundColor: '#333', marginTop: '5px' }}>
                    <div style={{ width: `${health}%`, height: '100%', backgroundColor: health > 30 ? 'green' : 'red', transition: 'width 0.2s' }} />
                </div>
            </div>

            <div style={{
                position: 'absolute',
                top: '20px',
                right: '20px',
                color: 'white',
                fontFamily: 'Arial, sans-serif',
                fontSize: '24px',
                textAlign: 'right',
                textShadow: '2px 2px 2px black',
                pointerEvents: 'none'
            }}>
                <div>Score: {score}</div>
                <div>Wave: {wave}</div>
            </div>

            {/* Game Over Screen */}
            {gameOver && (
                <div style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    width: '100%',
                    height: '100%',
                    backgroundColor: 'rgba(0, 0, 0, 0.8)',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'red',
                    zIndex: 20
                }}>
                    <h1 style={{ fontSize: '60px', fontFamily: 'Arial' }}>YOU DIED</h1>
                    <p style={{ color: 'white', fontSize: '24px', margin: '20px' }}>Final Score: {score}</p>
                    <button
                        onClick={onRestart}
                        style={{
                            padding: '15px 30px',
                            fontSize: '24px',
                            cursor: 'pointer',
                            backgroundColor: '#333',
                            color: 'white',
                            border: '2px solid white',
                            borderRadius: '5px'
                        }}
                    >
                        TRY AGAIN
                    </button>
                </div>
            )}
        </>
    );
};

export default HUD;
