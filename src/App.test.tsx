import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import App from './App'

const STORAGE_KEY = 'verdeos-data-v2'

const emptyData = {
  areas: [],
  jobs: [],
  visits: [],
  routines: [],
  stock: [],
}

beforeEach(() => {
  localStorage.clear()
})

afterEach(() => {
  cleanup()
  localStorage.clear()
})

describe('VerdeOS — testes de fumaça', () => {
  it('renderiza o App sem lançar erro', () => {
    render(<App />)

    expect(screen.getByRole('heading', { name: 'Visão geral' })).toBeInTheDocument()
  })

  it('exibe o dashboard com os indicadores zerados quando não há dados', () => {
    render(<App />)

    expect(screen.getByText('Áreas cadastradas')).toBeInTheDocument()
    expect(screen.getByText('Serviços em aberto')).toBeInTheDocument()
    expect(screen.getByText('Manutenções vencidas')).toBeInTheDocument()
    expect(screen.getByText('0 m² monitorados')).toBeInTheDocument()
  })

  it('inicializa com estado vazio quando o localStorage não possui dados', async () => {
    render(<App />)

    await waitFor(() => {
      expect(JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null')).toEqual(emptyData)
    })
  })

  it('recupera o estado vazio sem crashar quando o JSON salvo está corrompido', async () => {
    localStorage.setItem(STORAGE_KEY, '{json inválido')

    render(<App />)

    expect(screen.getByRole('heading', { name: 'Visão geral' })).toBeInTheDocument()
    expect(screen.getByText('0 m² monitorados')).toBeInTheDocument()

    await waitFor(() => {
      expect(JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null')).toEqual(emptyData)
    })
  })

  it('carrega um conjunto válido de dados previamente salvo', () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      ...emptyData,
      areas: [{
        id: 'area-1',
        name: 'Jardim de teste',
        kind: 'Jardim',
        size: 125,
        light: 'Sol pleno',
        irrigation: 'Manual',
        notes: '',
      }],
    }))

    render(<App />)

    expect(screen.getByText('1')).toBeInTheDocument()
    expect(screen.getByText('125 m² monitorados')).toBeInTheDocument()
  })

  it('cadastra uma área, persiste os dados e recupera o cadastro após remontar o App', async () => {
    const firstRender = render(<App />)

    fireEvent.click(screen.getByRole('button', { name: 'Áreas verdes' }))
    fireEvent.click(screen.getByRole('button', { name: 'Cadastrar área' }))
    fireEvent.change(screen.getByPlaceholderText('Ex.: Jardim da entrada'), {
      target: { value: 'Jardim principal' },
    })
    fireEvent.change(screen.getByPlaceholderText('Ex.: 85'), {
      target: { value: '240' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Salvar registro' }))

    expect(await screen.findByText('Jardim principal')).toBeInTheDocument()

    await waitFor(() => {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null')
      expect(saved.areas).toHaveLength(1)
      expect(saved.areas[0]).toMatchObject({
        name: 'Jardim principal',
        size: 240,
      })
    })

    firstRender.unmount()
    render(<App />)

    expect(await screen.findByText('Jardim principal')).toBeInTheDocument()
  })
})
