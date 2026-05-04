const express = require('express');
const path = require('path');
const WebSocket = require('ws');

const app = express();
const HTTP_PORT = 3000;
const WS_PORT = 8080;
app.use(express.static(path.join(__dirname, 'web')));
app.get('/',(req,res)=>{
    res.sendFile(path.join(__dirname, '/web/index.html'))
})
app.listen(HTTP_PORT,()=>{
    console.log(`Server started on http://localhost:${HTTP_PORT}`);
})


const wss = new WebSocket.Server({ port: WS_PORT });
console.log(`Web socket startet on port ${WS_PORT}`);

const tubines_count = 10;
const max_power_per_t = 2.5; // мвт
const total_capacity = tubines_count * max_power_per_t;

function generateData() {
    const windSpeed = (Math.random() * (15 - 2) + 2).toFixed(1);
    const windDirection = Math.floor(Math.random() * 360);

    const turbines = Array.from({ length: tubines_count }, (_, i) => {
        const efficiency = 0.8 + Math.random() * 0.2;
        let power = 0;

        if (windSpeed > 3 && windSpeed < 12) {
            power = (windSpeed / 12) * max_power_per_t * efficiency;
        } else if (windSpeed >= 12 && windSpeed < 25) {
            power = max_power_per_t * efficiency;
        }
        return {
            id: i + 1,
            power: +power.toFixed(2)
        };
    });
    const totalPower = +turbines.reduce((sum, t) => sum + t.power, 0).toFixed(2);
    const capacityFactor = +((totalPower / total_capacity) * 100).toFixed(1);
    return {
        type: 'DATA_UPDATE',
        timestamp: Date.now(),
        windSpeed,
        windDirection,
        totalPower,
        capacityFactor,
        turbines,
        status: 'online'
    };
}

wss.on('connection',(ws)=>{
    console.log("Client connected");
    ws.send(JSON.stringify(generateData()));
    const interval = setInterval(()=>{
        if(ws.readyState === WebSocket.OPEN){
            const data = generateData();
            ws.send(JSON.stringify(data));
        }
    },2000)

    ws.on('message',(msg)=>{
        console.log('Msg from client: ',msg.toString());
    })
    ws.on('close',()=>{
        console.log('Client disconnected');
        clearInterval(interval);
    })
    ws.on('error', (error) => {
        console.error('WebSocket error:', error);
        clearInterval(interval);
    });
})