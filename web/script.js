const socket = new WebSocket('ws://localhost:8080');

const ctxBar = document.getElementById('turbinesChart').getContext('2d');
const turbinesChart = new Chart(ctxBar, {
    type: 'bar',
    data: {
        labels: Array.from({ length: 10 }, (_, i) => `T${i + 1}`),
        datasets: [{
            label: 'Потужність (МВт)',
            data: new Array(10).fill(0),
            backgroundColor: 'rgba(52, 152, 219, 0.7)',
            borderColor: '#2980b9',
            borderWidth: 1,
            borderRadius: 5
        }]
    },
    options: { 
        responsive: true, 
        scales: { y: { beginAtZero: true, max: 2.5 } } 
    }
});

const ctxPolar = document.getElementById('windRoseChart').getContext('2d');
const windRoseChart = new Chart(ctxPolar, {
    type: 'polarArea',
    data: {
        labels: ['Пн', 'Пн-Сх', 'Сх', 'Пд-Сх', 'Пд', 'Пд-Зх', 'Зх', 'Пн-Зх'],
        datasets: [{
            label: 'Поточний напрямок',
            data: new Array(8).fill(0),
            backgroundColor: 'rgba(46, 204, 113, 0.5)'
        }]
    },
    options: {
        responsive: true,
        scales: {
            r: {
                min: 0,
                max: 20,
                ticks: { display: false }
            }
        },
        plugins: {
            legend: { position: 'bottom' }
        }
    }
});
socket.onmessage = (event) => {
    const data = JSON.parse(event.data);


    document.getElementById('windSpeed').innerText = data.windSpeed;
    document.getElementById('totalPower').innerText = data.totalPower;
    document.getElementById('windDirection').innerText = data.windDirection;
    document.getElementById('capacityFactor').innerText = data.capacityFactor;

    const powers = data.turbines.map(t => t.power);
    turbinesChart.data.datasets[0].data = powers;
    turbinesChart.update();


    const index = Math.floor(((data.windDirection + 22.5) % 360) / 45);
    const newData = new Array(8).fill(0);
    newData[index] = data.windSpeed; 
    windRoseChart.data.datasets[0].data = newData;
    windRoseChart.update();і
};