import { useState, useEffect } from 'react'
import Header from './Header'
import CardProduto from './CardProduto'

function App() {
  const [produtos, setProdutos] = useState([])

  useEffect(() => {
    fetch('http://localhost:3000/produtos')
      .then(res => res.json())
      .then(dados => setProdutos(dados))
  }, [])

  return (
    <div style={{ marginTop: '60px' }}>
      <Header />
      <div className="grid-produtos">
        {produtos.map(produto => (
          <CardProduto key={produto.id} produto={produto} />
        ))}
      </div>
    </div>
  )
}

export default App