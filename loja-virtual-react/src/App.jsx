import { useState, useEffect } from 'react'
import Header from './Header'
import CardProduto from './CardProduto'
import Detalhe from './Detalhe'

function App() {
  const [produtos, setProdutos] = useState([])

  const [produtoSelecionado, setProdutoSelecionado] = useState(null)

  useEffect(() => {
    fetch('http://localhost:3000/produtos')
      .then(res => res.json())
      .then(dados => setProdutos(dados))
  }, [])

  return (
    <div style={{ marginTop: '60px' }}>
      <Header />
      {/* 1. Se tem produto escolhido, mostra o detalhe */}
      {produtoSelecionado ? (
        <Detalhe 
        produto={produtoSelecionado}
        onVoltar={() => setProdutoSelecionado(null)}
        />
      ) : (
        <div className="grid-produtos">
        {produtos.map(produto => (
          <CardProduto key={produto.id} produto={produto}
          onClick={() => setProdutoSelecionado(produto)} />
        ))}
      </div>
      )} 
    </div>
  )
}



export default App