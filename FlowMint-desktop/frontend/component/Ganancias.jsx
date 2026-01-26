import React, { useState, useEffect } from 'react';
import { Card, Container, Row, Col, Form, Alert, Button } from 'react-bootstrap';
import { Bar, Line } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, LineElement, PointElement } from 'chart.js';
import 'bootstrap/dist/css/bootstrap.min.css';
import dayjs from 'dayjs'; // A library to handle dates

// Plugin personalizado para mostrar valores en los gráficos
const dataLabelsPlugin = {
  id: 'dataLabels',
  afterDatasetsDraw: function(chart) {
    const { ctx, data } = chart;
    const fontSize = 14; // Aumentar el tamaño
    const fontFamily = 'Arial, sans-serif';
    const fontWeight = 'bold';

    ctx.save();
    data.datasets.forEach((dataset, i) => {
      const meta = chart.getDatasetMeta(i);
      if (!meta.hidden) {
        meta.data.forEach((element, j) => {
          if (dataset.data[j] !== null) {
            // Dibujar texto con contorno para mejor visibilidad
            ctx.font = `${fontWeight} ${fontSize}px ${fontFamily}`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'bottom';

            const text = '$' + dataset.data[j].toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 });
            const position = element.tooltipPosition();

            // Dibujar contorno amarillo neon para mejor contraste
            ctx.strokeStyle = '#ffde0a'; // neon-yellow para mejor contraste
            ctx.lineWidth = 6; // Aumentar aún más el ancho del contorno
            ctx.strokeText(text, position.x, position.y - 8); // Ajustar posición

            // Dibujar texto principal en color negro para mayor contraste con el contorno
            ctx.fillStyle = 'black';
            ctx.fillText(text, position.x, position.y - 8); // Ajustar posición
          }
        });
      }
    });
    ctx.restore();
  }
};

ChartJS.register(CategoryScale, LinearScale, BarElement, LineElement, PointElement, Title, Tooltip, Legend, dataLabelsPlugin);

const Ganancias = () => {
  const [diarias, setDiarias] = useState([]);
  const [semanales, setSemanales] = useState([]);
  const [mensuales, setMensuales] = useState([]);
  const [anuales, setAnuales] = useState([]);
  const [mensualesPorServicio, setMensualesPorServicio] = useState([]);
  const [mensualesPorEmpleado, setMensualesPorEmpleado] = useState([]);
  const [anualesPorServicio, setAnualesPorServicio] = useState([]);
  const [anualesPorEmpleado, setAnualesPorEmpleado] = useState([]);
  const [resumen, setResumen] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [fechaInicio, setFechaInicio] = useState('');
  const [fechaFin, setFechaFin] = useState('');
  const [autoUpdateTimer, setAutoUpdateTimer] = useState(null); // Para actualizar automáticamente

  useEffect(() => {
    if (!fechaInicio || !fechaFin) {
      // Si no hay fechas seleccionadas, usar un rango predeterminado (últimos 30 días)
      const hoy = new Date();
      const hace30Dias = new Date();
      hace30Dias.setDate(hace30Dias.getDate() - 30);

      setFechaInicio(hace30Dias.toISOString().split('T')[0]);
      setFechaFin(hoy.toISOString().split('T')[0]);
    }
  }, []);

  useEffect(() => {
    if (fechaInicio && fechaFin) {
      fetchGanancias();
    }
  }, [fechaInicio, fechaFin]);

  // Limpiar temporizadores al desmontar el componente
  useEffect(() => {
    return () => {
      if (autoUpdateTimer) {
        clearTimeout(autoUpdateTimer);
      }
    };
  }, []);

  const fetchGanancias = async () => {
    setLoading(true);
    setError('');
    try {
      const responses = await Promise.all([
        window.api.revenueAPI.getDaily(fechaInicio, fechaFin),
        window.api.revenueAPI.getWeekly(fechaInicio, fechaFin),
        window.api.revenueAPI.getMonthly(fechaInicio, fechaFin),
        window.api.revenueAPI.getYearly(fechaInicio, fechaFin),
        window.api.revenueAPI.getMonthlyByService(fechaInicio, fechaFin),
        window.api.revenueAPI.getMonthlyByEmployee(fechaInicio, fechaFin),
        window.api.revenueAPI.getYearlyByService(fechaInicio, fechaFin),
        window.api.revenueAPI.getYearlyByEmployee(fechaInicio, fechaFin),
        window.api.revenueAPI.getSummary(fechaInicio, fechaFin)
      ]);

      setDiarias(responses[0]);
      setSemanales(responses[1]);
      setMensuales(responses[2]);
      setAnuales(responses[3]);
      setMensualesPorServicio(responses[4]);
      setMensualesPorEmpleado(responses[5]);
      setAnualesPorServicio(responses[6]);
      setAnualesPorEmpleado(responses[7]);
      setResumen(responses[8]);
    } catch (error) {
      console.error("Error fetching ganancias data:", error);
      setError('Error al cargar los datos de ganancias. Por favor, inténtalo de nuevo.');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (date) => dayjs(new Date(date)).format('DD/MM/YYYY');
  const formatWeek = (data) => `Semana ${data.semana} ${data.año}`;
  const formatMonthYear = (mes, año) => `${mes}/${año}`;
  const formatYear = (año) => `${año}`;

  const getChartData = (data, label, isLine = false) => {
    if (!data || !Array.isArray(data)) {
      return { labels: [], datasets: [{ label, data: [], backgroundColor: [], borderColor: [] }] };
    }

    // Determinar el tipo de datos basado en las propiedades
    const labels = data.map(item => {
      if (item.fecha) return formatDate(item.fecha); // Ganancias diarias
      if (item.semana) return formatWeek(item); // Ganancias semanales
      if (item.mes) return formatMonthYear(item.mes, item.año); // Ganancias mensuales
      if (item.año && item.mes === undefined && item.semana === undefined) return formatYear(item.año); // Ganancias anuales
      return '';
    });

    const totals = data.map(item => item.total || 0);

    // Usar colores neon estándar con mejor contraste
    const neonCyan = 'rgba(0, 243, 255, 1)';  // neon cyan
    const neonCyanLight = 'rgba(0, 243, 255, 0.2)';  // neon cyan claro para áreas
    const neonGreen = 'rgba(22, 242, 179, 1)'; // neon green
    const neonGreenLight = 'rgba(22, 242, 179, 0.2)'; // neon green claro para áreas

    const backgroundColor = isLine ? neonCyanLight : neonGreenLight;
    const borderColor = isLine ? neonCyan : neonGreen;

    return {
      labels,
      datasets: [
        {
          label,
          data: totals,
          backgroundColor,
          borderColor,
          borderWidth: isLine ? 3 : 2,
          tension: isLine ? 0.4 : 0,
          fill: isLine,
          pointBackgroundColor: borderColor,
          pointBorderColor: '#fff',
          pointBorderWidth: 2,
          pointRadius: 4,
          pointHoverRadius: 6,
        },
      ],
    };
  };

  const getChartDataWithColors = (data, label) => {
    if (!data || !Array.isArray(data)) {
      return { labels: [], datasets: [] };
    }

    // Agrupar por categoría (servicio o empleado) y por período (mes/año)
    const categorias = [...new Set(data.map(item => item.servicio || item.empleado))];
    const periodos = [...new Set(data.map(item =>
      item.mes ? `${item.año}-${String(item.mes).padStart(2, '0')}` : `${item.año}`
    ))];
    periodos.sort();

    // Colores neon mejorados para mejor legibilidad
    const coloresBase = [
      'rgba(22, 242, 179, 0.7)',   // neon-green
      'rgba(0, 243, 255, 0.7)',    // neon-cyan
      'rgba(255, 0, 110, 0.7)',    // neon-pink
      'rgba(139, 92, 246, 0.7)',   // neon-purple
      'rgba(255, 214, 10, 0.7)',   // neon-yellow
      'rgba(255, 109, 0, 0.7)',    // neon-orange
      'rgba(0, 150, 255, 0.7)',    // neon-blue
    ];

    const bordes = [
      'rgba(22, 242, 179, 1)',   // neon-green
      'rgba(0, 243, 255, 1)',    // neon-cyan
      'rgba(255, 0, 110, 1)',    // neon-pink
      'rgba(139, 92, 246, 1)',   // neon-purple
      'rgba(255, 214, 10, 1)',   // neon-yellow
      'rgba(255, 109, 0, 1)',    // neon-orange
      'rgba(0, 150, 255, 1)',    // neon-blue
    ];

    const datasets = categorias.map((categoria, index) => {
      const colorIndex = index % coloresBase.length;
      const backgroundColor = coloresBase[colorIndex];
      const borderColor = bordes[colorIndex];

      return {
        label: categoria,
        data: periodos.map(periodo => {
          const item = data.find(d => {
            const periodoItem = d.mes ? `${d.año}-${String(d.mes).padStart(2, '0')}` : `${d.año}`;
            const categoriaItem = d.servicio || d.empleado;
            return periodoItem === periodo && categoriaItem === categoria;
          });
          return item ? item.total : 0;
        }),
        backgroundColor: backgroundColor,
        borderColor: borderColor,
        borderWidth: 2,
        borderSkipped: false,
      };
    });

    return {
      labels: periodos,
      datasets,
    };
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false, // Permite que los gráficos se adapten al contenedor
    plugins: {
      legend: {
        position: 'top',
        labels: {
          color: 'var(--neon-cyan)', // Mejor contraste con color neon
          font: {
            size: 13,
            weight: 'bold'
          },
          padding: 15,
        },
      },
      title: {
        display: false, // Ahora no mostramos título duplicado
        color: 'var(--neon-cyan)',
        font: {
          size: 16,
          weight: 'bold',
        },
        padding: {
          top: 10,
          bottom: 20
        }
      },
      tooltip: {
        backgroundColor: 'rgba(0, 243, 255, 0.9)', // Fondo con color neon cyan semi-transparente
        titleColor: 'black', // Título en negro para mejor contraste
        titleFont: {
          size: 16,
          weight: 'bold'
        },
        bodyColor: 'black', // Cuerpo en negro para mejor contraste
        bodyFont: {
          size: 16,
          weight: 'bold'
        },
        borderColor: 'white',
        borderWidth: 2,
        padding: 12,
        displayColors: false, // Ocultar los cuadros de color para mayor limpieza
        boxPadding: 6, // Espaciado interno
        callbacks: {
          label: function(context) {
            let label = context.dataset.label || '';
            if (label) {
              label += ': ';
            }
            if (context.parsed.y !== null) {
              label += '$' + context.parsed.y.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
            }
            return label;
          }
        }
      },
    },
    scales: {
      x: {
        ticks: {
          color: 'var(--neon-green)', // Mejor contraste en neon
          maxRotation: 45,
          minRotation: 0,
          font: {
            size: 14, // Aumentar tamaño
            weight: 'bold'
          }
        },
        grid: {
          color: 'rgba(0, 243, 255, 0.2)', // Ligeramente más opaco para mejor visibilidad
          drawBorder: false,
        },
        title: {
          display: false,
          text: 'Período',
          color: 'var(--text-secondary)',
          font: {
            size: 14,
            weight: 'bold'
          }
        }
      },
      y: {
        ticks: {
          color: 'var(--neon-purple)', // Mejor contraste en neon
          font: {
            size: 14, // Aumentar tamaño
            weight: 'bold'
          },
          // Formato de número para los valores del eje Y
          callback: function(value) {
            if (value >= 1000) {
              return '$' + (value / 1000).toFixed(1) + 'k';
            }
            return '$' + value;
          }
        },
        grid: {
          color: 'rgba(0, 243, 255, 0.2)', // Ligeramente más opaco para mejor visibilidad
          drawBorder: false,
        },
        title: {
          display: false,
          text: 'Monto ($)',
          color: 'var(--text-secondary)',
          font: {
            size: 14,
            weight: 'bold'
          }
        }
      },
    },
    animation: {
      duration: 1000,
      easing: 'easeInOutQuart'
    }
  };

  return (
    <Container fluid className="p-4">
      <h1 className="text-center mb-4 text-neon-cyan">Reporte de Ganancias</h1>

      {/* Controles de fecha */}
      <Card className="mb-4" style={{ background: 'var(--bg-card)', borderColor: 'var(--border-color)' }}>
        <Card.Body>
          <Row className="align-items-end">
            <Col md={4}>
              <Form.Group className="mb-3">
                <Form.Label className="text-neon-cyan fw-bold">Fecha Inicio</Form.Label>
                <Form.Control
                  type="date"
                  value={fechaInicio}
                  onChange={(e) => {
                    setFechaInicio(e.target.value);

                    // Limpiar el temporizador anterior si existe
                    if (autoUpdateTimer) {
                      clearTimeout(autoUpdateTimer);
                    }

                    // Establecer un nuevo temporizador para refrescar datos después de 800ms
                    const timer = setTimeout(() => {
                      if (fechaFin) { // Solo actualizar si ambas fechas están seleccionadas
                        fetchGanancias();
                      }
                    }, 800);

                    setAutoUpdateTimer(timer);
                  }}
                  onClick={() => {
                    // Opcional: Asegurar que el campo de fecha fin también esté disponible
                    // para una mejor experiencia de usuario
                  }}
                  style={{
                    background: 'var(--bg-tertiary)',
                    color: 'var(--text-primary)',
                    borderColor: 'var(--neon-cyan)',
                    borderWidth: '2px',
                    borderRadius: '8px',
                    padding: '8px'
                  }}
                  className="focus-neon"
                  onBlur={() => {
                    // Opcional: aquí podríamos añadir lógica para actualizar datos
                    // cuando el campo pierde el foco
                  }}
                />
              </Form.Group>
            </Col>
            <Col md={4}>
              <Form.Group className="mb-3">
                <Form.Label className="text-neon-cyan fw-bold">Fecha Fin</Form.Label>
                <Form.Control
                  type="date"
                  value={fechaFin}
                  onChange={(e) => {
                    setFechaFin(e.target.value);

                    // Limpiar el temporizador anterior si existe
                    if (autoUpdateTimer) {
                      clearTimeout(autoUpdateTimer);
                    }

                    // Establecer un nuevo temporizador para refrescar datos después de 800ms
                    const timer = setTimeout(() => {
                      if (fechaInicio) { // Solo actualizar si ambas fechas están seleccionadas
                        fetchGanancias();
                      }
                    }, 800);

                    setAutoUpdateTimer(timer);
                  }}
                  onClick={() => {
                    // Opcional: Asegurar que el campo de fecha inicio también esté disponible
                    // para una mejor experiencia de usuario
                  }}
                  style={{
                    background: 'var(--bg-tertiary)',
                    color: 'var(--text-primary)',
                    borderColor: 'var(--neon-cyan)',
                    borderWidth: '2px',
                    borderRadius: '8px',
                    padding: '8px'
                  }}
                  className="focus-neon"
                  onBlur={() => {
                    // Opcional: aquí podríamos añadir lógica para actualizar datos
                    // cuando el campo pierde el foco
                  }}
                />
              </Form.Group>
            </Col>
            <Col md={4}>
              <Button
                variant="success"
                className="w-100"
                onClick={fetchGanancias}
                disabled={loading || autoUpdateTimer !== null}
              >
                {loading ? (
                  <>
                    <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
                    {' '}Cargando...
                  </>
                ) : 'Actualizar Reporte'}
              </Button>
            </Col>
          </Row>
        </Card.Body>
      </Card>

      {error && <Alert variant="danger" className="alert-error">{error}</Alert>}

      {/* Resumen de Ganancias */}
      {resumen && (
        <Card className="mb-4 shadow-lg" style={{ background: 'var(--bg-card)', borderColor: 'var(--border-color)' }}>
          <Card.Header className="text-center py-4" style={{ background: 'linear-gradient(135deg, var(--bg-tertiary) 0%, var(--bg-card) 100%)', borderColor: 'var(--border-color)', color: 'var(--neon-cyan)' }}>
            <h4 className="mb-0 text-neon-cyan">Resumen de Ganancias</h4>
          </Card.Header>
          <Card.Body>
            <Row className="g-4">
              <Col md={4}>
                <Card className="text-center h-100 border-0" style={{ background: 'rgba(0, 243, 255, 0.05)', border: '1px solid rgba(0, 243, 255, 0.2)', borderRadius: '12px' }}>
                  <Card.Body className="d-flex flex-column justify-content-center">
                    <Card.Title className="text-neon-green mb-3">Total</Card.Title>
                    <div className="mt-auto">
                      <Card.Text className="display-5 fw-bold text-neon-cyan mb-0">
                        ${resumen.total?.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) || '0.00'}
                      </Card.Text>
                    </div>
                  </Card.Body>
                </Card>
              </Col>
              <Col md={4}>
                <Card className="text-center h-100 border-0" style={{ background: 'rgba(22, 242, 179, 0.05)', border: '1px solid rgba(22, 242, 179, 0.2)', borderRadius: '12px' }}>
                  <Card.Body className="d-flex flex-column justify-content-center">
                    <Card.Title className="text-neon-green mb-3">Promedio Diario</Card.Title>
                    <div className="mt-auto">
                      <Card.Text className="display-5 fw-bold text-neon-purple mb-0">
                        ${resumen.promedioPorDia?.toFixed(2) || '0.00'}
                      </Card.Text>
                    </div>
                  </Card.Body>
                </Card>
              </Col>
              <Col md={4}>
                <Card className="text-center h-100 border-0" style={{ background: 'rgba(255, 0, 110, 0.05)', border: '1px solid rgba(255, 0, 110, 0.2)', borderRadius: '12px' }}>
                  <Card.Body className="d-flex flex-column justify-content-center">
                    <Card.Title className="text-neon-green mb-3">Turnos</Card.Title>
                    <div className="mt-auto">
                      <Card.Text className="display-5 fw-bold text-neon-pink mb-0">
                        {resumen.totalTurnos || 0}
                      </Card.Text>
                    </div>
                  </Card.Body>
                </Card>
              </Col>
            </Row>
          </Card.Body>
        </Card>
      )}

      {/* Gráficos de Ganancias */}
      <Row className="mb-4">
        <Col xs={12} md={6}>
          <Card style={{ background: 'var(--bg-card)', borderColor: 'var(--border-color)' }}>
            <Card.Header style={{ background: 'var(--bg-tertiary)', borderColor: 'var(--border-color)', color: 'var(--neon-cyan)' }}>
              Ganancias Diarias
            </Card.Header>
            <Card.Body>
              <div style={{ height: '400px' }}>
                {diarias && diarias.length > 0 ? (
                  <Line
                    data={getChartData(diarias, 'Ganancias Diarias', true)}
                    options={{ ...chartOptions, plugins: { ...chartOptions.plugins, title: { ...chartOptions.plugins.title, display: false } } }}
                  />
                ) : (
                  <div className="d-flex align-items-center justify-content-center h-100 text-center text-muted">
                    <p className="mb-0">No hay datos disponibles para este período</p>
                  </div>
                )}
              </div>
            </Card.Body>
          </Card>
        </Col>
        <Col xs={12} md={6}>
          <Card style={{ background: 'var(--bg-card)', borderColor: 'var(--border-color)' }}>
            <Card.Header style={{ background: 'var(--bg-tertiary)', borderColor: 'var(--border-color)', color: 'var(--neon-cyan)' }}>
              Ganancias Semanales
            </Card.Header>
            <Card.Body>
              <div style={{ height: '400px' }}>
                {semanales && semanales.length > 0 ? (
                  <Bar
                    data={getChartData(semanales, 'Ganancias Semanales')}
                    options={{ ...chartOptions, plugins: { ...chartOptions.plugins, title: { ...chartOptions.plugins.title, display: false } } }}
                  />
                ) : (
                  <div className="d-flex align-items-center justify-content-center h-100 text-center text-muted">
                    <p className="mb-0">No hay datos disponibles para este período</p>
                  </div>
                )}
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <Row className="mb-4">
        <Col xs={12} md={6}>
          <Card style={{ background: 'var(--bg-card)', borderColor: 'var(--border-color)' }}>
            <Card.Header style={{ background: 'var(--bg-tertiary)', borderColor: 'var(--border-color)', color: 'var(--neon-cyan)' }}>
              Ganancias Mensuales
            </Card.Header>
            <Card.Body>
              <div style={{ height: '400px' }}>
                {mensuales && mensuales.length > 0 ? (
                  <Bar
                    data={getChartData(mensuales, 'Ganancias Mensuales')}
                    options={{ ...chartOptions, plugins: { ...chartOptions.plugins, title: { ...chartOptions.plugins.title, display: false } } }}
                  />
                ) : (
                  <div className="d-flex align-items-center justify-content-center h-100 text-center text-muted">
                    <p className="mb-0">No hay datos disponibles para este período</p>
                  </div>
                )}
              </div>
            </Card.Body>
          </Card>
        </Col>
        <Col xs={12} md={6}>
          <Card style={{ background: 'var(--bg-card)', borderColor: 'var(--border-color)' }}>
            <Card.Header style={{ background: 'var(--bg-tertiary)', borderColor: 'var(--border-color)', color: 'var(--neon-cyan)' }}>
              Ganancias Anuales
            </Card.Header>
            <Card.Body>
              <div style={{ height: '400px' }}>
                {anuales && anuales.length > 0 ? (
                  <Bar
                    data={getChartData(anuales, 'Ganancias Anuales')}
                    options={{ ...chartOptions, plugins: { ...chartOptions.plugins, title: { ...chartOptions.plugins.title, display: false } } }}
                  />
                ) : (
                  <div className="d-flex align-items-center justify-content-center h-100 text-center text-muted">
                    <p className="mb-0">No hay datos disponibles para este período</p>
                  </div>
                )}
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <Row className="mb-4">
        <Col xs={12} md={6}>
          <Card style={{ background: 'var(--bg-card)', borderColor: 'var(--border-color)' }}>
            <Card.Header style={{ background: 'var(--bg-tertiary)', borderColor: 'var(--border-color)', color: 'var(--neon-cyan)' }}>
              Ganancias Mensuales por Servicio
            </Card.Header>
            <Card.Body>
              <div style={{ height: '400px' }}>
                {mensualesPorServicio && mensualesPorServicio.length > 0 ? (
                  <Bar
                    data={getChartDataWithColors(mensualesPorServicio, 'Ganancias Mensuales por Servicio')}
                    options={{ ...chartOptions, plugins: { ...chartOptions.plugins, title: { ...chartOptions.plugins.title, display: false } } }}
                  />
                ) : (
                  <div className="d-flex align-items-center justify-content-center h-100 text-center text-muted">
                    <p className="mb-0">No hay datos disponibles para este período</p>
                  </div>
                )}
              </div>
            </Card.Body>
          </Card>
        </Col>
        <Col xs={12} md={6}>
          <Card style={{ background: 'var(--bg-card)', borderColor: 'var(--border-color)' }}>
            <Card.Header style={{ background: 'var(--bg-tertiary)', borderColor: 'var(--border-color)', color: 'var(--neon-cyan)' }}>
              Ganancias Anuales por Servicio
            </Card.Header>
            <Card.Body>
              <div style={{ height: '400px' }}>
                {anualesPorServicio && anualesPorServicio.length > 0 ? (
                  <Bar
                    data={getChartDataWithColors(anualesPorServicio, 'Ganancias Anuales por Servicio')}
                    options={{ ...chartOptions, plugins: { ...chartOptions.plugins, title: { ...chartOptions.plugins.title, display: false } } }}
                  />
                ) : (
                  <div className="d-flex align-items-center justify-content-center h-100 text-center text-muted">
                    <p className="mb-0">No hay datos disponibles para este período</p>
                  </div>
                )}
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <Row className="mb-4">
        <Col xs={12} md={6}>
          <Card style={{ background: 'var(--bg-card)', borderColor: 'var(--border-color)' }}>
            <Card.Header style={{ background: 'var(--bg-tertiary)', borderColor: 'var(--border-color)', color: 'var(--neon-cyan)' }}>
              Ganancias Mensuales por Empleado
            </Card.Header>
            <Card.Body>
              <div style={{ height: '400px' }}>
                {mensualesPorEmpleado && mensualesPorEmpleado.length > 0 ? (
                  <Bar
                    data={getChartDataWithColors(mensualesPorEmpleado, 'Ganancias Mensuales por Empleado')}
                    options={{ ...chartOptions, plugins: { ...chartOptions.plugins, title: { ...chartOptions.plugins.title, display: false } } }}
                  />
                ) : (
                  <div className="d-flex align-items-center justify-content-center h-100 text-center text-muted">
                    <p className="mb-0">No hay datos disponibles para este período</p>
                  </div>
                )}
              </div>
            </Card.Body>
          </Card>
        </Col>
        <Col xs={12} md={6}>
          <Card style={{ background: 'var(--bg-card)', borderColor: 'var(--border-color)' }}>
            <Card.Header style={{ background: 'var(--bg-tertiary)', borderColor: 'var(--border-color)', color: 'var(--neon-cyan)' }}>
              Ganancias Anuales por Empleado
            </Card.Header>
            <Card.Body>
              <div style={{ height: '400px' }}>
                {anualesPorEmpleado && anualesPorEmpleado.length > 0 ? (
                  <Bar
                    data={getChartDataWithColors(anualesPorEmpleado, 'Ganancias Anuales por Empleado')}
                    options={{ ...chartOptions, plugins: { ...chartOptions.plugins, title: { ...chartOptions.plugins.title, display: false } } }}
                  />
                ) : (
                  <div className="d-flex align-items-center justify-content-center h-100 text-center text-muted">
                    <p className="mb-0">No hay datos disponibles para este período</p>
                  </div>
                )}
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default Ganancias;
