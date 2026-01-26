// api-tester.js

const API_BASE_URL = 'http://localhost:8080/api';

const log = (message, color) => {
    const colors = {
        reset: "\x1b[0m",
        green: "\x1b[32m",
        red: "\x1b[31m",
        cyan: "\x1b[36m",
        yellow: "\x1b[33m"
    };
    console.log(`${colors[color] || colors.reset}%s${colors.reset}`, message);
};

async function testClientes() {
    log('\n--- Probando Módulo de Clientes ---', 'cyan');
    let clientId;

    try {
        // 1. CREATE
        log('Paso 1: Creando un nuevo cliente...', 'yellow');
        const newClient = {
            nombre: 'Juan',
            apellido: 'Prueba',
            email: `juan.prueba.${Date.now()}@test.com`,
            telefono: '123456789'
        };
        let response = await fetch(`${API_BASE_URL}/clientes`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(newClient)
        });
        let data = await response.json();
        if (!response.ok || !data.id) throw new Error(`Fallo al crear: ${JSON.stringify(data)}`);
        clientId = data.id;
        log(`-> Cliente creado con ID: ${clientId}`, 'green');

        // 2. READ (Single)
        log(`Paso 2: Leyendo el cliente ${clientId}...`, 'yellow');
        response = await fetch(`${API_BASE_URL}/clientes/${clientId}`);
        data = await response.json();
        if (!response.ok || data.id !== clientId) throw new Error(`Fallo al leer: ${JSON.stringify(data)}`);
        log(`-> Cliente leído correctamente: ${data.nombre} ${data.apellido}`, 'green');

        // 3. UPDATE
        log(`Paso 3: Actualizando el cliente ${clientId}...`, 'yellow');
        const updatedClient = { nombre: 'Juan Actualizado' };
        response = await fetch(`${API_BASE_URL}/clientes/${clientId}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(updatedClient)
        });
        data = await response.json();
        if (!response.ok) throw new Error(`Fallo al actualizar: ${JSON.stringify(data)}`);
        
        response = await fetch(`${API_BASE_URL}/clientes/${clientId}`);
        data = await response.json();
        if (data.nombre !== 'Juan Actualizado') throw new Error(`La actualización no se reflejó: ${JSON.stringify(data)}`);
        log(`-> Cliente actualizado correctamente a: ${data.nombre}`, 'green');

        // 4. DELETE
        log(`Paso 4: Eliminando el cliente ${clientId}...`, 'yellow');
        response = await fetch(`${API_BASE_URL}/clientes/${clientId}`, { method: 'DELETE' });
        data = await response.json();
        if (!response.ok) throw new Error(`Fallo al eliminar: ${JSON.stringify(data)}`);
        log('-> Cliente eliminado correctamente.', 'green');

        // 5. VERIFY DELETION
        log(`Paso 5: Verificando eliminación del cliente ${clientId}...`, 'yellow');
        response = await fetch(`${API_BASE_URL}/clientes/${clientId}`);
        const finalData = await response.json();
        if (response.ok && finalData) {
             throw new Error(`El cliente todavía existe: ${JSON.stringify(finalData)}`);
        }
        log('-> Verificación de eliminación exitosa.', 'green');
        
        log('--- Módulo de Clientes: PRUEBAS PASADAS ✅ ---', 'green');
        return true;

    } catch (error) {
        log(`--- Módulo de Clientes: PRUEBAS FALLIDAS ❌ ---`, 'red');
        log(error.message, 'red');
        if (clientId) {
            // Cleanup failed test
            try {
                await fetch(`${API_BASE_URL}/clientes/${clientId}`, { method: 'DELETE' });
            } catch (cleanupError) {
                log('Error en la limpieza del cliente de prueba.', 'red');
            }
        }
        return false;
    }
}

async function testEmpleados() {
    log('\n--- Probando Módulo de Empleados ---', 'cyan');
    let empleadoId;

    try {
        // 1. CREATE
        log('Paso 1: Creando un nuevo empleado...', 'yellow');
        const newEmpleado = {
            nombre: 'Ana',
            apellido: 'García',
            email: `ana.garcia.${Date.now()}@test.com`,
            telefono: '987654321',
            especialidad: 'Peluquera'
        };
        let response = await fetch(`${API_BASE_URL}/empleados`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(newEmpleado)
        });
        let data = await response.json();
        if (!response.ok || !data.id) throw new Error(`Fallo al crear empleado: ${JSON.stringify(data)}`);
        empleadoId = data.id;
        log(`-> Empleado creado con ID: ${empleadoId}`, 'green');

        // 2. READ (Single)
        log(`Paso 2: Leyendo el empleado ${empleadoId}...`, 'yellow');
        response = await fetch(`${API_BASE_URL}/empleados/${empleadoId}`);
        data = await response.json();
        if (!response.ok || data.id !== empleadoId) throw new Error(`Fallo al leer empleado: ${JSON.stringify(data)}`);
        log(`-> Empleado leído correctamente: ${data.nombre} ${data.apellido}`, 'green');

        // 3. UPDATE
        log(`Paso 3: Actualizando el empleado ${empleadoId}...`, 'yellow');
        const updatedEmpleado = { nombre: 'Ana Updated', especialidad: 'Estilista' };
        response = await fetch(`${API_BASE_URL}/empleados/${empleadoId}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(updatedEmpleado)
        });
        data = await response.json();
        if (!response.ok) throw new Error(`Fallo al actualizar empleado: ${JSON.stringify(data)}`);
        
        response = await fetch(`${API_BASE_URL}/empleados/${empleadoId}`);
        data = await response.json();
        if (data.nombre !== 'Ana Updated' || data.especialidad !== 'Estilista') throw new Error(`La actualización del empleado no se reflejó: ${JSON.stringify(data)}`);
        log(`-> Empleado actualizado correctamente a: ${data.nombre} (${data.especialidad})`, 'green');

        // 4. DELETE
        log(`Paso 4: Eliminando el empleado ${empleadoId}...`, 'yellow');
        response = await fetch(`${API_BASE_URL}/empleados/${empleadoId}`, { method: 'DELETE' });
        data = await response.json();
        if (!response.ok) throw new Error(`Fallo al eliminar empleado: ${JSON.stringify(data)}`);
        log('-> Empleado eliminado correctamente.', 'green');

        // 5. VERIFY DELETION
        log(`Paso 5: Verificando eliminación del empleado ${empleadoId}...`, 'yellow');
        response = await fetch(`${API_BASE_URL}/empleados/${empleadoId}`);
        const finalData = await response.json();
        if (response.ok && finalData) {
             throw new Error(`El empleado todavía existe: ${JSON.stringify(finalData)}`);
        }
        log('-> Verificación de eliminación de empleado exitosa.', 'green');
        
        log('--- Módulo de Empleados: PRUEBAS PASADAS ✅ ---', 'green');
        return true;

    } catch (error) {
        log(`--- Módulo de Empleados: PRUEBAS FALLIDAS ❌ ---`, 'red');
        log(error.message, 'red');
        if (empleadoId) {
            // Cleanup failed test
            try {
                await fetch(`${API_BASE_URL}/empleados/${empleadoId}`, { method: 'DELETE' });
            } catch (cleanupError) {
                log('Error en la limpieza del empleado de prueba.', 'red');
            }
        }
        return false;
    }
}

async function testServicios() {
    log('\n--- Probando Módulo de Servicios ---', 'cyan');
    let servicioId;

    try {
        // 1. CREATE
        log('Paso 1: Creando un nuevo servicio...', 'yellow');
        const newServicio = {
            nombre: `Corte de Pelo ${Date.now()}`,
            descripcion: 'Corte moderno para caballero',
            duracion: 30, // minutos
            precio: 25.00
        };
        let response = await fetch(`${API_BASE_URL}/servicios`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(newServicio)
        });
        let data = await response.json();
        if (!response.ok || !data.id) throw new Error(`Fallo al crear servicio: ${JSON.stringify(data)}`);
        servicioId = data.id;
        log(`-> Servicio creado con ID: ${servicioId}`, 'green');

        // 2. READ (Single)
        log(`Paso 2: Leyendo el servicio ${servicioId}...`, 'yellow');
        response = await fetch(`${API_BASE_URL}/servicios/${servicioId}`);
        data = await response.json();
        if (!response.ok || data.id !== servicioId) throw new Error(`Fallo al leer servicio: ${JSON.stringify(data)}`);
        log(`-> Servicio leído correctamente: ${data.nombre} - ${data.precio}`, 'green');

        // 3. UPDATE
        log(`Paso 3: Actualizando el servicio ${servicioId}...`, 'yellow');
        const updatedServicio = { nombre: `Corte de Pelo Actualizado ${Date.now()}`, precio: 30.00 };
        response = await fetch(`${API_BASE_URL}/servicios/${servicioId}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(updatedServicio)
        });
        data = await response.json();
        if (!response.ok) throw new Error(`Fallo al actualizar servicio: ${JSON.stringify(data)}`);
        
        response = await fetch(`${API_BASE_URL}/servicios/${servicioId}`);
        data = await response.json();
        if (data.nombre.includes('Actualizado') === false || data.precio !== 30.00) throw new Error(`La actualización del servicio no se reflejó: ${JSON.stringify(data)}`);
        log(`-> Servicio actualizado correctamente a: ${data.nombre} - ${data.precio}`, 'green');

        // 4. DELETE
        log(`Paso 4: Eliminando el servicio ${servicioId}...`, 'yellow');
        response = await fetch(`${API_BASE_URL}/servicios/${servicioId}`, { method: 'DELETE' });
        data = await response.json();
        if (!response.ok) throw new Error(`Fallo al eliminar servicio: ${JSON.stringify(data)}`);
        log('-> Servicio eliminado correctamente.', 'green');

        // 5. VERIFY DELETION
        log(`Paso 5: Verificando eliminación del servicio ${servicioId}...`, 'yellow');
        response = await fetch(`${API_BASE_URL}/servicios/${servicioId}`);
        const finalData = await response.json();
        if (response.ok && finalData) {
             throw new Error(`El servicio todavía existe: ${JSON.stringify(finalData)}`);
        }
        log('-> Verificación de eliminación de servicio exitosa.', 'green');
        
        log('--- Módulo de Servicios: PRUEBAS PASADAS ✅ ---', 'green');
        return true;

    } catch (error) {
        log(`--- Módulo de Servicios: PRUEBAS FALLIDAS ❌ ---`, 'red');
        log(error.message, 'red');
        if (servicioId) {
            // Cleanup failed test
            try {
                await fetch(`${API_BASE_URL}/servicios/${servicioId}`, { method: 'DELETE' });
            } catch (cleanupError) {
                log('Error en la limpieza del servicio de prueba.', 'red');
            }
        }
        return false;
    }
}


async function testServicios() {
    log('\n--- Probando Módulo de Servicios ---', 'cyan');
    let servicioId;

    try {
        // 1. CREATE
        log('Paso 1: Creando un nuevo servicio...', 'yellow');
        const newServicio = {
            nombre: `Corte de Pelo ${Date.now()}`,
            descripcion: 'Corte moderno para caballero',
            duracion: 30, // minutos
            precio: 25.00
        };
        let response = await fetch(`${API_BASE_URL}/servicios`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(newServicio)
        });
        let data = await response.json();
        if (!response.ok || !data.id) throw new Error(`Fallo al crear servicio: ${JSON.stringify(data)}`);
        servicioId = data.id;
        log(`-> Servicio creado con ID: ${servicioId}`, 'green');

        // 2. READ (Single)
        log(`Paso 2: Leyendo el servicio ${servicioId}...`, 'yellow');
        response = await fetch(`${API_BASE_URL}/servicios/${servicioId}`);
        data = await response.json();
        if (!response.ok || data.id !== servicioId) throw new Error(`Fallo al leer servicio: ${JSON.stringify(data)}`);
        log(`-> Servicio leído correctamente: ${data.nombre} - ${data.precio}`, 'green');

        // 3. UPDATE
        log(`Paso 3: Actualizando el servicio ${servicioId}...`, 'yellow');
        const updatedServicio = { nombre: `Corte de Pelo Actualizado ${Date.now()}`, precio: 30.00 };
        response = await fetch(`${API_BASE_URL}/servicios/${servicioId}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(updatedServicio)
        });
        data = await response.json();
        if (!response.ok) throw new Error(`Fallo al actualizar servicio: ${JSON.stringify(data)}`);
        
        response = await fetch(`${API_BASE_URL}/servicios/${servicioId}`);
        data = await response.json();
        if (data.nombre.includes('Actualizado') === false || data.precio !== 30.00) throw new Error(`La actualización del servicio no se reflejó: ${JSON.stringify(data)}`);
        log(`-> Servicio actualizado correctamente a: ${data.nombre} - ${data.precio}`, 'green');

        // 4. DELETE
        log(`Paso 4: Eliminando el servicio ${servicioId}...`, 'yellow');
        response = await fetch(`${API_BASE_URL}/servicios/${servicioId}`, { method: 'DELETE' });
        data = await response.json();
        if (!response.ok) throw new Error(`Fallo al eliminar servicio: ${JSON.stringify(data)}`);
        log('-> Servicio eliminado correctamente.', 'green');

        // 5. VERIFY DELETION
        log(`Paso 5: Verificando eliminación del servicio ${servicioId}...`, 'yellow');
        response = await fetch(`${API_BASE_URL}/servicios/${servicioId}`);
        const finalData = await response.json();
        if (response.ok && finalData) {
             throw new Error(`El servicio todavía existe: ${JSON.stringify(finalData)}`);
        }
        log('-> Verificación de eliminación de servicio exitosa.', 'green');
        
        log('--- Módulo de Servicios: PRUEBAS PASADAS ✅ ---', 'green');
        return true;

    } catch (error) {
        log(`--- Módulo de Servicios: PRUEBAS FALLIDAS ❌ ---`, 'red');
        log(error.message, 'red');
        if (servicioId) {
            // Cleanup failed test
            try {
                await fetch(`${API_BASE_URL}/servicios/${servicioId}`, { method: 'DELETE' });
            } catch (cleanupError) {
                log('Error en la limpieza del servicio de prueba.', 'red');
            }
        }
        return false;
    }
}

async function testTurnos() {
    log('\n--- Probando Módulo de Turnos ---', 'cyan');
    let turnoId;
    let clienteId, empleadoId, servicioId; // IDs for related entities

    try {
        // Pre-requisites: Create a client, employee, and service for the appointment
        log('Pre-requisito: Creando cliente, empleado y servicio para el turno...', 'yellow');
        const newClient = { nombre: 'Cliente Turno', apellido: 'Test', email: `cliente.turno.${Date.now()}@test.com` };
        let resClient = await fetch(`${API_BASE_URL}/clientes`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(newClient) });
        clienteId = (await resClient.json()).id;

        const newEmployee = { nombre: 'Empleado Turno', apellido: 'Test', email: `empleado.turno.${Date.now()}@test.com`, especialidad: 'Barbero' };
        let resEmployee = await fetch(`${API_BASE_URL}/empleados`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(newEmployee) });
        empleadoId = (await resEmployee.json()).id;

        const newService = { nombre: `Servicio Turno ${Date.now()}`, duracion: 60, precio: 50.00 };
        let resService = await fetch(`${API_BASE_URL}/servicios`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(newService) });
        servicioId = (await resService.json()).id;
        log(`-> Prerequisitos creados: Cliente ${clienteId}, Empleado ${empleadoId}, Servicio ${servicioId}`, 'green');

        // 1. CREATE
        log('Paso 1: Creando un nuevo turno...', 'yellow');
        const newTurno = {
            clienteId: clienteId,
            empleadoId: empleadoId,
            servicioId: servicioId,
            fechaHora: new Date().toISOString(),
            estado: 'pendiente'
        };
        let response = await fetch(`${API_BASE_URL}/turnos`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(newTurno)
        });
        let data = await response.json();
        if (!response.ok || !data.id) throw new Error(`Fallo al crear turno: ${JSON.stringify(data)}`);
        turnoId = data.id;
        log(`-> Turno creado con ID: ${turnoId}`, 'green');

        // 2. READ (Single)
        log(`Paso 2: Leyendo el turno ${turnoId}...`, 'yellow');
        response = await fetch(`${API_BASE_URL}/turnos/${turnoId}`);
        data = await response.json();
        if (!response.ok || data.id !== turnoId) throw new Error(`Fallo al leer turno: ${JSON.stringify(data)}`);
        log(`-> Turno leído correctamente: Cliente ${data.cliente.nombre}, Empleado ${data.empleado.nombre}`, 'green');

        // 3. UPDATE
        log(`Paso 3: Actualizando el turno ${turnoId}...`, 'yellow');
        const updatedTurno = { estado: 'confirmado' };
        response = await fetch(`${API_BASE_URL}/turnos/${turnoId}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(updatedTurno)
        });
        data = await response.json();
        if (!response.ok) throw new Error(`Fallo al actualizar turno: ${JSON.stringify(data)}`);
        
        response = await fetch(`${API_BASE_URL}/turnos/${turnoId}`);
        data = await response.json();
        if (data.estado !== 'confirmado') throw new Error(`La actualización del turno no se reflejó: ${JSON.stringify(data)}`);
        log(`-> Turno actualizado correctamente a estado: ${data.estado}`, 'green');

        // 4. DELETE
        log(`Paso 4: Eliminando el turno ${turnoId}...`, 'yellow');
        response = await fetch(`${API_BASE_URL}/turnos/${turnoId}`, { method: 'DELETE' });
        data = await response.json();
        if (!response.ok) throw new Error(`Fallo al eliminar turno: ${JSON.stringify(data)}`);
        log('-> Turno eliminado correctamente.', 'green');

        // 5. VERIFY DELETION
        log(`Paso 5: Verificando eliminación del turno ${turnoId}...`, 'yellow');
        response = await fetch(`${API_BASE_URL}/turnos/${turnoId}`);
        const finalData = await response.json();
        if (response.ok && finalData) {
             throw new Error(`El turno todavía existe: ${JSON.stringify(finalData)}`);
        }
        log('-> Verificación de eliminación de turno exitosa.', 'green');
        
        log('--- Módulo de Turnos: PRUEBAS PASADAS ✅ ---', 'green');
        return true;

    } catch (error) {
        log(`--- Módulo de Turnos: PRUEBAS FALLIDAS ❌ ---`, 'red');
        log(error.message, 'red');
        return false;
    } finally {
        // Cleanup pre-requisites
        if (clienteId) await fetch(`${API_BASE_URL}/clientes/${clienteId}`, { method: 'DELETE' }).catch(e => log(`Error en limpieza de cliente ${clienteId}: ${e.message}`, 'red'));
        if (empleadoId) await fetch(`${API_BASE_URL}/empleados/${empleadoId}`, { method: 'DELETE' }).catch(e => log(`Error en limpieza de empleado ${empleadoId}: ${e.message}`, 'red'));
        if (servicioId) await fetch(`${API_BASE_URL}/servicios/${servicioId}`, { method: 'DELETE' }).catch(e => log(`Error en limpieza de servicio ${servicioId}: ${e.message}`, 'red'));
    }
}


module.exports.runAllApiTests = async function() {
    log('\n=== INICIANDO PRUEBAS DE API INTERNAS ===', 'cyan');
    const results = [];
    results.push(await testClientes());
    results.push(await testEmpleados());
    results.push(await testServicios());
    // Aquí se añadirán las pruebas para otros módulos.
    // results.push(await testServicios());

    if (results.some(res => !res)) {
        log('\n\nAlgunas pruebas fallaron. Revisar los registros.', 'red');
        return false;
    } else {
        log('\n\nTodas las pruebas pasaron exitosamente.', 'green');
        return true;
    }
}
