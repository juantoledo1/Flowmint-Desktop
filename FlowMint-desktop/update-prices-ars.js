const { prisma } = require('./prisma/prisma.service');

async function updatePricesToARS() {
  try {
    console.log('Actualizando precios a Pesos Argentinos...');
    
    // Actualizar los servicios con precios en ARS
    const servicios = await prisma.servicio.findMany();
    
    for (const servicio of servicios) {
      let nuevoPrecio = servicio.precio;
      
      // Convertir precios aproximadamente de USD a ARS (tasa hipotética de 1 USD = 1000 ARS)
      if (servicio.nombre.toLowerCase().includes('corte')) {
        if (servicio.nombre.toLowerCase().includes('hombre')) {
          nuevoPrecio = 15000; // Aproximadamente $15 ARS
        } else {
          nuevoPrecio = 20000; // Aproximadamente $20 ARS
        }
      } else if (servicio.nombre.toLowerCase().includes('peinado')) {
        nuevoPrecio = 25000; // Aproximadamente $25 ARS
      } else if (servicio.nombre.toLowerCase().includes('barba')) {
        nuevoPrecio = 12000; // Aproximadamente $12 ARS
      } else {
        // Para otros servicios, multiplicar por una tasa de conversión
        nuevoPrecio = servicio.precio * 1000;
      }
      
      await prisma.servicio.update({
        where: { servicio_id: servicio.servicio_id },
        data: { precio: nuevoPrecio }
      });
      
      console.log(`✓ Servicio "${servicio.nombre}" actualizado de $${servicio.precio} a $${nuevoPrecio} ARS`);
    }
    
    console.log('\n✓ Precios actualizados a Pesos Argentinos exitosamente!');
    
  } catch (error) {
    console.error('Error al actualizar precios a ARS:', error.message);
  } finally {
    await prisma.$disconnect();
  }
}

// Inicializar Prisma y luego actualizar los precios
const { initializePrisma } = require('./prisma/prisma.service');

initializePrisma()
  .then(() => {
    console.log('Prisma inicializado correctamente');
    return updatePricesToARS();
  })
  .catch(error => {
    console.error('Error al inicializar Prisma:', error.message);
  });