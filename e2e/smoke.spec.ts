import { expect, test } from '@playwright/test'

test('el panel de control carga con los datos de demostración', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'Panel de control' })).toBeVisible()
  await expect(page.getByText('Documentos activos', { exact: true })).toBeVisible()
  await expect(page.getByText('Estado del protocolo')).toBeVisible()
})

test('la búsqueda indexada encuentra un documento por palabra clave', async ({ page }) => {
  await page.goto('/#/documentos')
  await expect(page.getByRole('heading', { name: 'Documentos' })).toBeVisible()
  await page.getByLabel('Buscar documentos').fill('inventario')
  await expect(page.getByText('OFI-2026-0142')).toBeVisible()
})

test('registra un documento nuevo y lo muestra en el detalle', async ({ page }) => {
  await page.goto('/#/documentos/nuevo')
  await expect(page.getByRole('heading', { name: 'Nuevo documento' })).toBeVisible()

  await page.getByLabel('Título del documento').fill('Oficio de prueba automatizada')
  await page.getByLabel('Categoría').selectOption({ label: 'Oficios' })
  await page.getByLabel('Código del documento').fill('OFI-2026-9001')
  await page.getByLabel('Remitente / responsable').fill('Equipo de calidad')

  await page.locator('#meta-numero_oficio').fill('OFI-2026-9001')
  await page.locator('#meta-remitente').fill('Equipo de calidad')
  await page.locator('#meta-asunto').fill('Validación E2E del flujo de registro')
  await page.locator('#meta-fecha_emision').fill('2026-11-30')

  await page.getByLabel('Etiquetas').fill('e2e, pruebas')

  await page.locator('input[type="file"]').setInputFiles({
    name: 'prueba.pdf',
    mimeType: 'application/pdf',
    buffer: Buffer.from('%PDF-1.4\n1 0 obj<</Type/Catalog>>endobj\ntrailer<</Root 1 0 R>>\n%%EOF'),
  })

  await page.getByRole('button', { name: 'Registrar documento' }).first().click()

  await expect(page.getByRole('heading', { name: 'Oficio de prueba automatizada' })).toBeVisible()
  await expect(page.getByText('OFI-2026-9001').first()).toBeVisible()
})
