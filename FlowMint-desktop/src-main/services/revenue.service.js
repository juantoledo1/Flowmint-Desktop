class RevenueService {
  constructor(prisma) {
    this.prisma = prisma;
  }

  async getDaily(startDate, endDate) {
    const whereClause = {
      estado: { in: ['confirmado', 'completado'] },
      ...(startDate && endDate && { fecha_hora: { gte: new Date(startDate), lte: new Date(endDate) } }),
    };
    const turnos = await this.prisma.turno.findMany({ where: whereClause, include: { servicio: true } });
    const gananciasPorFecha = turnos.reduce((acc, turno) => {
      const fecha = turno.fecha_hora.toISOString().split('T')[0];
      if (!acc[fecha]) {
        acc[fecha] = { fecha: new Date(fecha), total: 0, appointments: 0 };
      }
      acc[fecha].total += turno.servicio.precio;
      acc[fecha].appointments += 1;  // Incrementar contador de turnos
      acc[fecha].average = acc[fecha].total / acc[fecha].appointments;  // Calcular promedio
      return acc;
    }, {});
    return Object.values(gananciasPorFecha).sort((a, b) => new Date(a.fecha).getTime() - new Date(b.fecha).getTime());
  }

  async getWeekly(startDate, endDate) {
    const whereClause = {
      estado: { in: ['confirmado', 'completado'] },
      ...(startDate && endDate && { fecha_hora: { gte: new Date(startDate), lte: new Date(endDate) } }),
    };
    const turnos = await this.prisma.turno.findMany({ where: whereClause, include: { servicio: true } });
    const gananciasPorSemana = turnos.reduce((acc, turno) => {
      const fecha = new Date(turno.fecha_hora);
      const primerDiaAnio = new Date(fecha.getFullYear(), 0, 1);
      const numeroSemana = Math.ceil(((fecha - primerDiaAnio) / 86400000 + primerDiaAnio.getDay() + 1) / 7);
      const semanaKey = `${fecha.getFullYear()}-W${numeroSemana.toString().padStart(2, '0')}`;
      if (!acc[semanaKey]) {
        acc[semanaKey] = { año: fecha.getFullYear(), semana: numeroSemana, total: 0, appointments: 0 };
      }
      acc[semanaKey].total += turno.servicio.precio;
      acc[semanaKey].appointments += 1;  // Incrementar contador de turnos
      acc[semanaKey].average = acc[semanaKey].total / acc[semanaKey].appointments;  // Calcular promedio
      return acc;
    }, {});
    return Object.values(gananciasPorSemana).sort((a, b) => (a.año - b.año) || (a.semana - b.semana));
  }

  async getMonthly(startDate, endDate) {
    const whereClause = {
      estado: { in: ['confirmado', 'completado'] },
      ...(startDate && endDate && { fecha_hora: { gte: new Date(startDate), lte: new Date(endDate) } }),
    };
    const turnos = await this.prisma.turno.findMany({ where: whereClause, include: { servicio: true } });
    const gananciasPorMes = turnos.reduce((acc, turno) => {
      const fecha = new Date(turno.fecha_hora);
      const mesKey = `${fecha.getFullYear()}-${(fecha.getMonth() + 1).toString().padStart(2, '0')}`;
      if (!acc[mesKey]) {
        acc[mesKey] = { año: fecha.getFullYear(), mes: fecha.getMonth() + 1, total: 0, appointments: 0 };
      }
      acc[mesKey].total += turno.servicio.precio;
      acc[mesKey].appointments += 1;  // Incrementar contador de turnos
      acc[mesKey].average = acc[mesKey].total / acc[mesKey].appointments;  // Calcular promedio
      return acc;
    }, {});
    return Object.values(gananciasPorMes).sort((a, b) => (a.año - b.año) || (a.mes - b.mes));
  }

  async getYearly(startDate, endDate) {
    const whereClause = {
      estado: { in: ['confirmado', 'completado'] },
      ...(startDate && endDate && { fecha_hora: { gte: new Date(startDate), lte: new Date(endDate) } }),
    };
    const turnos = await this.prisma.turno.findMany({ where: whereClause, include: { servicio: true } });
    const gananciasPorAnio = turnos.reduce((acc, turno) => {
      const anio = new Date(turno.fecha_hora).getFullYear();
      if (!acc[anio]) {
        acc[anio] = { año: anio, total: 0, appointments: 0 };
      }
      acc[anio].total += turno.servicio.precio;
      acc[anio].appointments += 1;  // Incrementar contador de turnos
      acc[anio].average = acc[anio].total / acc[anio].appointments;  // Calcular promedio
      return acc;
    }, {});
    return Object.values(gananciasPorAnio).sort((a, b) => a.año - b.año);
  }

  async getMonthlyByService(startDate, endDate) {
    const whereClause = {
      estado: { in: ['confirmado', 'completado'] },
      ...(startDate && endDate && { fecha_hora: { gte: new Date(startDate), lte: new Date(endDate) } }),
    };
    const turnos = await this.prisma.turno.findMany({ where: whereClause, include: { servicio: true } });
    const ganancias = turnos.reduce((acc, turno) => {
      const fecha = new Date(turno.fecha_hora);
      const mesKey = `${fecha.getFullYear()}-${(fecha.getMonth() + 1).toString().padStart(2, '0')}`;
      const key = `${mesKey}-${turno.servicio_id}`;
      if (!acc[key]) {
        acc[key] = {
          año: fecha.getFullYear(),
          mes: fecha.getMonth() + 1,
          servicioId: turno.servicio_id,
          servicio: turno.servicio.nombre,
          total: 0,
          appointments: 0  // Contador de turnos
        };
      }
      acc[key].total += turno.servicio.precio;
      acc[key].appointments += 1;  // Incrementar contador de turnos
      acc[key].average = acc[key].total / acc[key].appointments;  // Calcular promedio
      return acc;
    }, {});
    return Object.values(ganancias).sort((a, b) => (a.año - b.año) || (a.mes - b.mes) || (a.servicioId - b.servicioId));
  }

  async getYearlyByService(startDate, endDate) {
    const whereClause = {
      estado: { in: ['confirmado', 'completado'] },
      ...(startDate && endDate && { fecha_hora: { gte: new Date(startDate), lte: new Date(endDate) } }),
    };
    const turnos = await this.prisma.turno.findMany({ where: whereClause, include: { servicio: true } });
    const ganancias = turnos.reduce((acc, turno) => {
      const fecha = new Date(turno.fecha_hora);
      const key = `${fecha.getFullYear()}-${turno.servicio_id}`;
      if (!acc[key]) {
        acc[key] = {
          año: fecha.getFullYear(),
          servicioId: turno.servicio_id,
          servicio: turno.servicio.nombre,
          total: 0,
          appointments: 0  // Contador de turnos
        };
      }
      acc[key].total += turno.servicio.precio;
      acc[key].appointments += 1;  // Incrementar contador de turnos
      acc[key].average = acc[key].total / acc[key].appointments;  // Calcular promedio
      return acc;
    }, {});
    return Object.values(ganancias).sort((a, b) => (a.año - b.año) || (a.servicioId - b.servicioId));
  }

  async getMonthlyByEmployee(startDate, endDate) {
    const whereClause = {
      estado: { in: ['confirmado', 'completado'] },
      ...(startDate && endDate && { fecha_hora: { gte: new Date(startDate), lte: new Date(endDate) } }),
    };
    const turnos = await this.prisma.turno.findMany({ where: whereClause, include: { servicio: true, empleado: true } });
    const ganancias = turnos.reduce((acc, turno) => {
      const fecha = new Date(turno.fecha_hora);
      const mesKey = `${fecha.getFullYear()}-${(fecha.getMonth() + 1).toString().padStart(2, '0')}`;
      const key = `${mesKey}-${turno.empleado_id}`;
      if (!acc[key]) {
        acc[key] = {
          año: fecha.getFullYear(),
          mes: fecha.getMonth() + 1,
          empleadoId: turno.empleado_id,
          empleado: `${turno.empleado.nombre} ${turno.empleado.apellido}`,
          total: 0,
          appointments: 0  // Contador de turnos
        };
      }
      acc[key].total += turno.servicio.precio;
      acc[key].appointments += 1;  // Incrementar contador de turnos
      acc[key].average = acc[key].total / acc[key].appointments;  // Calcular promedio
      return acc;
    }, {});
    return Object.values(ganancias).sort((a, b) => (a.año - b.año) || (a.mes - b.mes) || (a.empleadoId - b.empleadoId));
  }

  async getYearlyByEmployee(startDate, endDate) {
    const whereClause = {
      estado: { in: ['confirmado', 'completado'] },
      ...(startDate && endDate && { fecha_hora: { gte: new Date(startDate), lte: new Date(endDate) } }),
    };
    const turnos = await this.prisma.turno.findMany({ where: whereClause, include: { servicio: true, empleado: true } });
    const ganancias = turnos.reduce((acc, turno) => {
      const fecha = new Date(turno.fecha_hora);
      const key = `${fecha.getFullYear()}-${turno.empleado_id}`;
      if (!acc[key]) {
        acc[key] = {
          año: fecha.getFullYear(),
          empleadoId: turno.empleado_id,
          empleado: `${turno.empleado.nombre} ${turno.empleado.apellido}`,
          total: 0,
          appointments: 0  // Contador de turnos
        };
      }
      acc[key].total += turno.servicio.precio;
      acc[key].appointments += 1;  // Incrementar contador de turnos
      acc[key].average = acc[key].total / acc[key].appointments;  // Calcular promedio
      return acc;
    }, {});
    return Object.values(ganancias).sort((a, b) => (a.año - b.año) || (a.empleadoId - b.empleadoId));
  }

  async getSummary(startDate, endDate) {
    const whereClause = {
      estado: { in: ['confirmado', 'completado'] },
      ...(startDate && endDate && { fecha_hora: { gte: new Date(startDate), lte: new Date(endDate) } }),
    };
    const turnos = await this.prisma.turno.findMany({ where: whereClause, include: { servicio: true } });
    const total = turnos.reduce((sum, turno) => sum + turno.servicio.precio, 0);

    let promedioPorTurno = 0;
    if (turnos.length > 0) {
      promedioPorTurno = total / turnos.length;
    }

    let promedioPorDia = 0;
    if (startDate && endDate) {
      const start = new Date(startDate);
      const end = new Date(endDate);
      const diffTime = Math.abs(end.getTime() - start.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      promedioPorDia = diffDays > 0 ? total / diffDays : 0;
    } else {
      const hoy = new Date();
      const hace30Dias = new Date(new Date().setDate(hoy.getDate() - 30));
      const turnosRecientes = await this.prisma.turno.findMany({
        where: { estado: { in: ['confirmado', 'completado'] }, fecha_hora: { gte: hace30Dias } },
        include: { servicio: true },
      });
      const totalReciente = turnosRecientes.reduce((sum, turno) => sum + turno.servicio.precio, 0);
      promedioPorDia = totalReciente / 30;
    }
    return { total, promedioPorTurno, promedioPorDia, totalTurnos: turnos.length };
  }
}

module.exports = RevenueService;