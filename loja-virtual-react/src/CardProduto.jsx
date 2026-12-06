// 1. Recebe o produto como prop

function CardProduto({produto}) {
    return(
        <div className="card-produto">
            <div className="card-foto">📦</div>
            <div className="card-info">
                <p className="card-nome">{produto.nome}</p>
                <p className="card-preco">R$ {produto.preco.toFixed(2)}</p>
            </div>
        </div>
    )
}

export default CardProduto

import './CardProduto.css'