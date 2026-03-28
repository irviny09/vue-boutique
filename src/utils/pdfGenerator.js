/**
 * Genera un PDF profesional con el detalle de la venta.
 * @param {Object} venta - Objeto VentaDTO con detalles.
 */
export const generateReceiptPDF = (venta) => {
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();

  // COLORES Y ESTILOS
  const primaryColor = [0, 0, 0]; // Negro para la marca
  const secondaryColor = [100, 100, 100]; // Gris para textos secundarios

  // 1. ENCABEZADO / LOGO
  doc.setFont("helvetica", "bold");
  doc.setFontSize(28);
  doc.setTextColor(...primaryColor);
  doc.text("PERRONSOTA", 20, 30);
  
  doc.setFontSize(10);
  doc.setTextColor(...secondaryColor);
  doc.text("Boutique de Ropa Exclusiva", 20, 38);
  doc.text("RFC: UBAM2803B-TIENDA", 20, 43);

  // 2. INFORMACIÓN DEL PEDIDO
  doc.setFontSize(12);
  doc.setTextColor(...primaryColor);
  doc.text("DETALLE DE COMPRA", 140, 30);
  
  doc.setFontSize(10);
  doc.setTextColor(0, 0, 0);
  doc.text(`Folio: #VENTA-${venta.ventaId}`, 140, 38);
  doc.text(`Fecha: ${new Date(venta.fechaVenta).toLocaleDateString()}`, 140, 43);
  doc.text(`Estado: ${venta.estado}`, 140, 48);

  // 3. TABLA DE PRODUCTOS
  const columns = ["Producto", "Talla", "Color", "Cant.", "P. Unit", "Subtotal"];
  const rows = venta.detalles.map(d => [
    d.nombreProducto,
    d.talla,
    d.color,
    d.cantidad,
    `$${d.precioUnitario}`,
    `$${d.subtotal}`
  ]);

  doc.autoTable({
    startY: 60,
    head: [columns],
    body: rows,
    theme: 'striped',
    headStyles: { fillColor: [0, 0, 0] },
    margin: { left: 20, right: 20 }
  });

  // 4. TOTAL
  const finalY = doc.lastAutoTable.finalY + 10;
  doc.setFontSize(14);
  doc.setFont("helvetica", "bold");
  doc.text(`TOTAL A PAGAR: $${venta.total}`, 140, finalY + 10);

  // 5. PIE DE PÁGINA
  doc.setFontSize(10);
  doc.setFont("helvetica", "italic");
  doc.setTextColor(...secondaryColor);
  doc.text("¡Gracias por tu compra!", 20, finalY + 30);
  doc.text("Este es un comprobante de pago digital.", 20, finalY + 35);

  // DESCARGAR
  doc.save(`Recibo_Perronsota_#${venta.ventaId}.pdf`);
};
