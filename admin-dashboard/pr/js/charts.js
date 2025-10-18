// Premium Admin Dashboard - Charts JavaScript

// === Chart Configuration ===
const chartConfig = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
        legend: {
            labels: {
                color: '#cbd5e1',
                font: {
                    family: 'Cairo, sans-serif'
                }
            }
        }
    },
    scales: {
        x: {
            ticks: {
                color: '#94a3b8',
                font: {
                    family: 'Cairo, sans-serif'
                }
            },
            grid: {
                color: 'rgba(255, 255, 255, 0.1)',
                drawBorder: false
            }
        },
        y: {
            ticks: {
                color: '#94a3b8',
                font: {
                    family: 'Cairo, sans-serif'
                }
            },
            grid: {
                color: 'rgba(255, 255, 255, 0.1)',
                drawBorder: false
            }
        }
    }
};

// === Chart Instances ===
let chartInstances = {};

// === Initialize Charts ===
document.addEventListener('DOMContentLoaded', function() {
    initializeAllCharts();
    setupChartEventListeners();
});

function initializeAllCharts() {
    console.log('📊 Initializing Charts...');
    
    // Initialize all chart types
    initializeUsersChart();
    initializeCoursesChart();
    initializeRevenueChart();
    initializeActivityChart();
    initializePerformanceChart();
    
    console.log('✅ Charts initialized');
}

// === Users Growth Chart ===
function initializeUsersChart() {
    const ctx = document.getElementById('usersChart');
    if (!ctx) return;
    
    const data = {
        labels: ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو'],
        datasets: [{
            label: 'المستخدمين الجدد',
            data: [120, 190, 300, 500, 200, 300, 450],
            borderColor: 'rgb(99, 102, 241)',
            backgroundColor: 'rgba(99, 102, 241, 0.1)',
            tension: 0.4,
            fill: true,
            pointBackgroundColor: 'rgb(99, 102, 241)',
            pointBorderColor: '#fff',
            pointBorderWidth: 2,
            pointRadius: 6,
            pointHoverRadius: 8
        }, {
            label: 'المستخدمين النشطين',
            data: [80, 150, 250, 400, 180, 250, 380],
            borderColor: 'rgb(16, 185, 129)',
            backgroundColor: 'rgba(16, 185, 129, 0.1)',
            tension: 0.4,
            fill: true,
            pointBackgroundColor: 'rgb(16, 185, 129)',
            pointBorderColor: '#fff',
            pointBorderWidth: 2,
            pointRadius: 6,
            pointHoverRadius: 8
        }]
    };
    
    chartInstances.usersChart = new Chart(ctx, {
        type: 'line',
        data: data,
        options: {
            ...chartConfig,
            interaction: {
                intersect: false,
                mode: 'index'
            },
            plugins: {
                ...chartConfig.plugins,
                tooltip: {
                    backgroundColor: 'rgba(0, 0, 0, 0.8)',
                    titleColor: '#fff',
                    bodyColor: '#fff',
                    borderColor: 'rgba(99, 102, 241, 0.3)',
                    borderWidth: 1
                }
            }
        }
    });
}

// === Courses Distribution Chart ===
function initializeCoursesChart() {
    const ctx = document.getElementById('coursesChart');
    if (!ctx) return;
    
    const data = {
        labels: ['البرمجة', 'التصميم', 'التسويق', 'الأعمال', 'اللغات', 'العلوم'],
        datasets: [{
            data: [30, 25, 20, 15, 7, 3],
            backgroundColor: [
                'rgb(99, 102, 241)',
                'rgb(16, 185, 129)',
                'rgb(168, 85, 247)',
                'rgb(245, 158, 11)',
                'rgb(244, 63, 94)',
                'rgb(59, 130, 246)'
            ],
            borderWidth: 0,
            hoverOffset: 10
        }]
    };
    
    chartInstances.coursesChart = new Chart(ctx, {
        type: 'doughnut',
        data: data,
        options: {
            ...chartConfig,
            plugins: {
                ...chartConfig.plugins,
                legend: {
                    ...chartConfig.plugins.legend,
                    position: 'bottom',
                    labels: {
                        ...chartConfig.plugins.legend.labels,
                        padding: 20,
                        usePointStyle: true
                    }
                },
                tooltip: {
                    backgroundColor: 'rgba(0, 0, 0, 0.8)',
                    titleColor: '#fff',
                    bodyColor: '#fff',
                    borderColor: 'rgba(99, 102, 241, 0.3)',
                    borderWidth: 1,
                    callbacks: {
                        label: function(context) {
                            const label = context.label || '';
                            const value = context.parsed;
                            const total = context.dataset.data.reduce((a, b) => a + b, 0);
                            const percentage = ((value / total) * 100).toFixed(1);
                            return `${label}: ${value} (${percentage}%)`;
                        }
                    }
                }
            }
        }
    });
}

// === Revenue Chart ===
function initializeRevenueChart() {
    const ctx = document.getElementById('revenueChart');
    if (!ctx) return;
    
    const data = {
        labels: ['Q1', 'Q2', 'Q3', 'Q4'],
        datasets: [{
            label: 'الإيرادات (ألف ريال)',
            data: [120, 190, 300, 450],
            backgroundColor: 'rgba(99, 102, 241, 0.8)',
            borderColor: 'rgb(99, 102, 241)',
            borderWidth: 2,
            borderRadius: 8,
            borderSkipped: false
        }]
    };
    
    chartInstances.revenueChart = new Chart(ctx, {
        type: 'bar',
        data: data,
        options: {
            ...chartConfig,
            plugins: {
                ...chartConfig.plugins,
                tooltip: {
                    backgroundColor: 'rgba(0, 0, 0, 0.8)',
                    titleColor: '#fff',
                    bodyColor: '#fff',
                    borderColor: 'rgba(99, 102, 241, 0.3)',
                    borderWidth: 1
                }
            }
        }
    });
}

// === Activity Chart ===
function initializeActivityChart() {
    const ctx = document.getElementById('activityChart');
    if (!ctx) return;
    
    const data = {
        labels: ['السبت', 'الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة'],
        datasets: [{
            label: 'النشاط اليومي',
            data: [65, 59, 80, 81, 56, 55, 40],
            backgroundColor: 'rgba(16, 185, 129, 0.8)',
            borderColor: 'rgb(16, 185, 129)',
            borderWidth: 2,
            borderRadius: 4,
            borderSkipped: false
        }]
    };
    
    chartInstances.activityChart = new Chart(ctx, {
        type: 'bar',
        data: data,
        options: {
            ...chartConfig,
            plugins: {
                ...chartConfig.plugins,
                tooltip: {
                    backgroundColor: 'rgba(0, 0, 0, 0.8)',
                    titleColor: '#fff',
                    bodyColor: '#fff',
                    borderColor: 'rgba(16, 185, 129, 0.3)',
                    borderWidth: 1
                }
            }
        }
    });
}

// === Performance Chart ===
function initializePerformanceChart() {
    const ctx = document.getElementById('performanceChart');
    if (!ctx) return;
    
    const data = {
        labels: ['السرعة', 'الأمان', 'الموثوقية', 'سهولة الاستخدام', 'الدعم'],
        datasets: [{
            label: 'الأداء',
            data: [85, 90, 88, 92, 87],
            backgroundColor: 'rgba(168, 85, 247, 0.2)',
            borderColor: 'rgb(168, 85, 247)',
            borderWidth: 2,
            pointBackgroundColor: 'rgb(168, 85, 247)',
            pointBorderColor: '#fff',
            pointBorderWidth: 2,
            pointRadius: 6,
            pointHoverRadius: 8
        }]
    };
    
    chartInstances.performanceChart = new Chart(ctx, {
        type: 'radar',
        data: data,
        options: {
            ...chartConfig,
            scales: {
                r: {
                    beginAtZero: true,
                    max: 100,
                    ticks: {
                        color: '#94a3b8',
                        font: {
                            family: 'Cairo, sans-serif'
                        }
                    },
                    grid: {
                        color: 'rgba(255, 255, 255, 0.1)'
                    },
                    pointLabels: {
                        color: '#cbd5e1',
                        font: {
                            family: 'Cairo, sans-serif'
                        }
                    }
                }
            },
            plugins: {
                ...chartConfig.plugins,
                tooltip: {
                    backgroundColor: 'rgba(0, 0, 0, 0.8)',
                    titleColor: '#fff',
                    bodyColor: '#fff',
                    borderColor: 'rgba(168, 85, 247, 0.3)',
                    borderWidth: 1
                }
            }
        }
    });
}

// === Chart Event Listeners ===
function setupChartEventListeners() {
    // Chart hover effects
    setupChartHoverEffects();
    
    // Chart click events
    setupChartClickEvents();
    
    // Chart resize handling
    setupChartResizeHandling();
}

function setupChartHoverEffects() {
    Object.values(chartInstances).forEach(chart => {
        if (chart && chart.canvas) {
            chart.canvas.addEventListener('mouseenter', function() {
                this.style.cursor = 'pointer';
            });
            
            chart.canvas.addEventListener('mouseleave', function() {
                this.style.cursor = 'default';
            });
        }
    });
}

function setupChartClickEvents() {
    Object.entries(chartInstances).forEach(([chartName, chart]) => {
        if (chart && chart.canvas) {
            chart.canvas.addEventListener('click', function(event) {
                const points = chart.getElementsAtEventForMode(event, 'nearest', { intersect: true }, true);
                if (points.length > 0) {
                    handleChartClick(chartName, points[0]);
                }
            });
        }
    });
}

function handleChartClick(chartName, point) {
    console.log(`Chart clicked: ${chartName}`, point);
    
    // Handle different chart types
    switch(chartName) {
        case 'usersChart':
            handleUsersChartClick(point);
            break;
        case 'coursesChart':
            handleCoursesChartClick(point);
            break;
        case 'revenueChart':
            handleRevenueChartClick(point);
            break;
        case 'activityChart':
            handleActivityChartClick(point);
            break;
        case 'performanceChart':
            handlePerformanceChartClick(point);
            break;
    }
}

function handleUsersChartClick(point) {
    const dataIndex = point.index;
    const datasetIndex = point.datasetIndex;
    const value = chartInstances.usersChart.data.datasets[datasetIndex].data[dataIndex];
    const label = chartInstances.usersChart.data.labels[dataIndex];
    
    showNotification(`القيمة: ${value} - ${label}`, 'info');
}

function handleCoursesChartClick(point) {
    const dataIndex = point.index;
    const value = chartInstances.coursesChart.data.datasets[0].data[dataIndex];
    const label = chartInstances.coursesChart.data.labels[dataIndex];
    
    showNotification(`النسبة: ${value}% - ${label}`, 'info');
}

function handleRevenueChartClick(point) {
    const dataIndex = point.index;
    const value = chartInstances.revenueChart.data.datasets[0].data[dataIndex];
    const label = chartInstances.revenueChart.data.labels[dataIndex];
    
    showNotification(`الإيراد: ${value} ألف ريال - ${label}`, 'info');
}

function handleActivityChartClick(point) {
    const dataIndex = point.index;
    const value = chartInstances.activityChart.data.datasets[0].data[dataIndex];
    const label = chartInstances.activityChart.data.labels[dataIndex];
    
    showNotification(`النشاط: ${value} - ${label}`, 'info');
}

function handlePerformanceChartClick(point) {
    const dataIndex = point.index;
    const value = chartInstances.performanceChart.data.datasets[0].data[dataIndex];
    const label = chartInstances.performanceChart.data.labels[dataIndex];
    
    showNotification(`الأداء: ${value}% - ${label}`, 'info');
}

function setupChartResizeHandling() {
    window.addEventListener('resize', debounce(() => {
        Object.values(chartInstances).forEach(chart => {
            if (chart) {
                chart.resize();
            }
        });
    }, 250));
}

// === Chart Update Functions ===
function updateChart(chartName, newData) {
    if (chartInstances[chartName]) {
        chartInstances[chartName].data = newData;
        chartInstances[chartName].update('active');
    }
}

function updateUsersChart(newData) {
    updateChart('usersChart', newData);
}

function updateCoursesChart(newData) {
    updateChart('coursesChart', newData);
}

function updateRevenueChart(newData) {
    updateChart('revenueChart', newData);
}

function updateActivityChart(newData) {
    updateChart('activityChart', newData);
}

function updatePerformanceChart(newData) {
    updateChart('performanceChart', newData);
}

// === Chart Animation Functions ===
function animateChart(chartName, duration = 1000) {
    if (chartInstances[chartName]) {
        chartInstances[chartName].update('active');
        
        // Add custom animation
        const canvas = chartInstances[chartName].canvas;
        canvas.style.transition = `transform ${duration}ms ease-out`;
        canvas.style.transform = 'scale(1.05)';
        
        setTimeout(() => {
            canvas.style.transform = 'scale(1)';
        }, duration / 2);
    }
}

function animateAllCharts() {
    Object.keys(chartInstances).forEach((chartName, index) => {
        setTimeout(() => {
            animateChart(chartName);
        }, index * 200);
    });
}

// === Chart Export Functions ===
function exportChart(chartName, format = 'png') {
    if (chartInstances[chartName]) {
        const link = document.createElement('a');
        link.download = `${chartName}.${format}`;
        link.href = chartInstances[chartName].toBase64Image();
        link.click();
    }
}

function exportAllCharts(format = 'png') {
    Object.keys(chartInstances).forEach(chartName => {
        setTimeout(() => {
            exportChart(chartName, format);
        }, 500);
    });
}

// === Chart Data Generation ===
function generateRandomData(length, min = 0, max = 100) {
    return Array.from({ length }, () => Math.floor(Math.random() * (max - min + 1)) + min);
}

function generateTimeSeriesData(length, startValue = 0, trend = 1) {
    const data = [];
    let currentValue = startValue;
    
    for (let i = 0; i < length; i++) {
        data.push(currentValue);
        currentValue += Math.floor(Math.random() * 20) + trend;
    }
    
    return data;
}

// === Chart Theme Functions ===
function applyChartTheme(theme) {
    const colors = theme === 'dark' ? {
        text: '#cbd5e1',
        grid: 'rgba(255, 255, 255, 0.1)',
        background: 'rgba(0, 0, 0, 0.1)'
    } : {
        text: '#374151',
        grid: 'rgba(0, 0, 0, 0.1)',
        background: 'rgba(255, 255, 255, 0.1)'
    };
    
    Object.values(chartInstances).forEach(chart => {
        if (chart && chart.options) {
            // Update text colors
            if (chart.options.scales) {
                Object.values(chart.options.scales).forEach(scale => {
                    if (scale.ticks) {
                        scale.ticks.color = colors.text;
                    }
                    if (scale.grid) {
                        scale.grid.color = colors.grid;
                    }
                });
            }
            
            // Update legend colors
            if (chart.options.plugins && chart.options.plugins.legend) {
                chart.options.plugins.legend.labels.color = colors.text;
            }
            
            chart.update();
        }
    });
}

// === Utility Functions ===
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// === Export Functions ===
window.updateUsersChart = updateUsersChart;
window.updateCoursesChart = updateCoursesChart;
window.updateRevenueChart = updateRevenueChart;
window.updateActivityChart = updateActivityChart;
window.updatePerformanceChart = updatePerformanceChart;
window.animateAllCharts = animateAllCharts;
window.exportChart = exportChart;
window.exportAllCharts = exportAllCharts;
window.applyChartTheme = applyChartTheme;

