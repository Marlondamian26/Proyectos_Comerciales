export function formatoMonto(monto: number | string): string {
  const valor = Number(monto);
  if (!Number.isFinite(valor)) {
    throw new TypeError("El monto de pago no es un numero valido");
  }
  return valor.toFixed(2);
}
