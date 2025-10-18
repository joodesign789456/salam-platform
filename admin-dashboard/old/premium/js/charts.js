// Premium Admin Dashboard - Charts Manager

class ChartsManager {
    constructor() {
        this.charts = {};
        this.chartOptions = {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        usePointStyle: true,
                        padding: 20,
                        font: {
                            family: 'Cairo',
                            size: 12
                        }
                    }
                },
                tooltip: {
                    backgroundColor: 'rgba(0, 0, 0, 0.8)',
                    titleColor: 'white',
                    bodyColor: 'white',
                    borderColor: 'rgba(255, 255, 255, 0.1)',
                    borderWidth: 1,
                    cornerRadius: 8,
                    displayColors: true,
                    titleFont: {
                        family: 'Cairo',
                        size: 14,
                        weight: 'bold'
                    },
                    bodyFont: {
                        family: 'Cairo',
                        size: 12
                    }
                }
            },
            scales: {
                x: {
                    grid: {
                        display: false
                    },
                    ticks: {
                        font: {
                            family: 'Cairo',
                            size: 11
                        }
                    }
                },
                y: {
                    grid: {
                        color: 'rgba(0, 0, 0, 0.1)',
                        drawBorder: false
                    },
                    ticks: {
                        font: {
                            family: 'Cairo',
                            size: 11
                        }
                    }
                }
            },
            elements: {
                point: {
                    radius: 4,
                    hoverRadius: 6
                },
                line: {
                    tension: 0.4
                }
            }
        };
        this.init();
    }

    init() {
        this.setupChartControls();
        this.createUsersChart();
        this.createCoursesChart();
        this.setupResizeHandler();
    }

    // Setup chart controls
    setupChartControls() {
        // Users chart controls
        const userControls = document.querySelectorAll('[data-period]');
        userControls.forEach(control => {
            control.addEventListener('click', (e) => {
                // Remove active class from all controls
                userControls.forEach(c => c.classList.remove('active'));
                // Add active class to clicked control
                e.target.classList.add('active');
                
                const period = e.target.getAttribute('data-period');
                this.updateUsersChart(period);
            });
        });

        // Courses chart controls
        const courseControls = document.querySelectorAll('[data-type]');
        courseControls.forEach(control => {
            control.addEventListener('click', (e) => {
                // Remove active class from all controls
                courseControls.forEach(c => c.classList.remove('active'));
                // Add active class to clicked control
                e.target.classList.add('active');
                
                const type = e.target.getAttribute('data-type');
                this.updateCoursesChart(type);
            });
        });
    }

    // Create users chart
    createUsersChart() {
        const ctx = document.getElementById('usersChart');
        if (!ctx) return;

        const data = this.getUsersData('week');
        
        this.charts.users = new Chart(ctx, {
            type: 'line',
            data: data,
            options: {
                ...this.chartOptions,
                plugins: {
                    ...this.chartOptions.plugins,
                    title: {
                        display: true,
                        text: 'نمو المستخدمين',
                        font: {
                            family: 'Cairo',
                            size: 16,
                            weight: 'bold'
                        },
                        color: 'var(--gray-900)'
                    }
                },
                scales: {
                    ...this.chartOptions.scales,
                    y: {
                        ...this.chartOptions.scales.y,
                        beginAtZero: true,
                        ticks: {
                            ...this.chartOptions.scales.y.ticks,
                            callback: function(value) {
                                return value.toLocaleString();
                            }
                        }
                    }
                }
            }
        });
    }

    // Create courses chart
    createCoursesChart() {
        const ctx = document.getElementById('coursesChart');
        if (!ctx) return;

        const data = this.getCoursesData('category');
        
        this.charts.courses = new Chart(ctx, {
            type: 'doughnut',
            data: data,
            options: {
                ...this.chartOptions,
                plugins: {
                    ...this.chartOptions.plugins,
                    title: {
                        display: true,
                        text: 'توزيع الكورسات',
                        font: {
                            family: 'Cairo',
                            size: 16,
                            weight: 'bold'
                        },
                        color: 'var(--gray-900)'
                    }
                },
                cutout: '60%',
                radius: '80%'
            }
        });
    }

    // Get users data based on period
    getUsersData(period) {
        const data = {
            week: {
                labels: ['السبت', 'الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة'],
                datasets: [{
                    label: 'مستخدمين جدد',
                    data: [12, 19, 8, 15, 22, 18, 25],
                    borderColor: 'rgb(59, 130, 246)',
                    backgroundColor: 'rgba(59, 130, 246, 0.1)',
                    fill: true,
                    tension: 0.4
                }, {
                    label: 'مستخدمين نشطين',
                    data: [45, 52, 38, 48, 55, 62, 68],
                    borderColor: 'rgb(16, 185, 129)',
                    backgroundColor: 'rgba(16, 185, 129, 0.1)',
                    fill: true,
                    tension: 0.4
                }]
            },
            month: {
                labels: ['الأسبوع 1', 'الأسبوع 2', 'الأسبوع 3', 'الأسبوع 4'],
                datasets: [{
                    label: 'مستخدمين جدد',
                    data: [85, 92, 78, 95],
                    borderColor: 'rgb(59, 130, 246)',
                    backgroundColor: 'rgba(59, 130, 246, 0.1)',
                    fill: true,
                    tension: 0.4
                }, {
                    label: 'مستخدمين نشطين',
                    data: [245, 252, 238, 265],
                    borderColor: 'rgb(16, 185, 129)',
                    backgroundColor: 'rgba(16, 185, 129, 0.1)',
                    fill: true,
                    tension: 0.4
                }]
            },
            year: {
                labels: ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'],
                datasets: [{
                    label: 'مستخدمين جدد',
                    data: [320, 380, 290, 450, 520, 480, 600, 580, 650, 720, 680, 750],
                    borderColor: 'rgb(59, 130, 246)',
                    backgroundColor: 'rgba(59, 130, 246, 0.1)',
                    fill: true,
                    tension: 0.4
                }, {
                    label: 'مستخدمين نشطين',
                    data: [1200, 1350, 1180, 1450, 1620, 1580, 1800, 1780, 1850, 1920, 1880, 1950],
                    borderColor: 'rgb(16, 185, 129)',
                    backgroundColor: 'rgba(16, 185, 129, 0.1)',
                    fill: true,
                    tension: 0.4
                }]
            }
        };

        return data[period] || data.week;
    }

    // Get courses data based on type
    getCoursesData(type) {
        const data = {
            category: {
                labels: ['البرمجة', 'التصميم', 'التسويق', 'الأعمال', 'اللغات', 'أخرى'],
                datasets: [{
                    data: [35, 25, 15, 12, 8, 5],
                    backgroundColor: [
                        'rgb(59, 130, 246)',
                        'rgb(168, 85, 247)',
                        'rgb(16, 185, 129)',
                        'rgb(245, 158, 11)',
                        'rgb(244, 63, 94)',
                        'rgb(107, 114, 128)'
                    ],
                    borderWidth: 0,
                    hoverOffset: 10
                }]
            },
            level: {
                labels: ['مبتدئ', 'متوسط', 'متقدم', 'احترافي'],
                datasets: [{
                    data: [40, 30, 20, 10],
                    backgroundColor: [
                        'rgb(16, 185, 129)',
                        'rgb(59, 130, 246)',
                        'rgb(245, 158, 11)',
                        'rgb(168, 85, 247)'
                    ],
                    borderWidth: 0,
                    hoverOffset: 10
                }]
            }
        };

        return data[type] || data.category;
    }

    // Update users chart
    updateUsersChart(period) {
        if (this.charts.users) {
            const newData = this.getUsersData(period);
            this.charts.users.data = newData;
            this.charts.users.update('active');
        }
    }

    // Update courses chart
    updateCoursesChart(type) {
        if (this.charts.courses) {
            const newData = this.getCoursesData(type);
            this.charts.courses.data = newData;
            this.charts.courses.update('active');
        }
    }

    // Setup resize handler
    setupResizeHandler() {
        window.addEventListener('resize', debounce(() => {
            this.resizeCharts();
        }, 250));
    }

    // Resize all charts
    resizeCharts() {
        Object.values(this.charts).forEach(chart => {
            if (chart) {
                chart.resize();
            }
        });
    }

    // Destroy all charts
    destroyCharts() {
        Object.values(this.charts).forEach(chart => {
            if (chart) {
                chart.destroy();
            }
        });
        this.charts = {};
    }

    // Update chart colors for dark mode
    updateChartColors(isDark) {
        const colors = isDark ? {
            text: 'var(--dark-text-primary)',
            grid: 'rgba(255, 255, 255, 0.1)',
            tooltip: 'rgba(0, 0, 0, 0.9)'
        } : {
            text: 'var(--gray-900)',
            grid: 'rgba(0, 0, 0, 0.1)',
            tooltip: 'rgba(0, 0, 0, 0.8)'
        };

        Object.values(this.charts).forEach(chart => {
            if (chart) {
                chart.options.plugins.title.color = colors.text;
                chart.options.scales.y.grid.color = colors.grid;
                chart.options.plugins.tooltip.backgroundColor = colors.tooltip;
                chart.update();
            }
        });
    }

    // Add animation to charts
    animateCharts() {
        Object.values(this.charts).forEach(chart => {
            if (chart) {
                chart.update('active');
            }
        });
    }

    // Create custom chart
    createCustomChart(canvasId, type, data, options = {}) {
        const ctx = document.getElementById(canvasId);
        if (!ctx) return null;

        const defaultOptions = {
            ...this.chartOptions,
            ...options
        };

        const chart = new Chart(ctx, {
            type: type,
            data: data,
            options: defaultOptions
        });

        this.charts[canvasId] = chart;
        return chart;
    }

    // Export chart as image
    exportChart(chartName, format = 'png') {
        const chart = this.charts[chartName];
        if (!chart) return null;

        return chart.toBase64Image(format);
    }

    // Get chart data
    getChartData(chartName) {
        const chart = this.charts[chartName];
        if (!chart) return null;

        return chart.data;
    }

    // Update chart data
    updateChartData(chartName, newData) {
        const chart = this.charts[chartName];
        if (!chart) return false;

        chart.data = newData;
        chart.update('active');
        return true;
    }
}

// Initialize charts manager
let chartsManager;

document.addEventListener('DOMContentLoaded', function() {
    chartsManager = new ChartsManager();
    
    // Listen for theme changes
    document.addEventListener('themeChanged', (e) => {
        chartsManager.updateChartColors(e.detail.isDark);
    });
});

// Export for global access
window.chartsManager = chartsManager;

// Utility function for debouncing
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
