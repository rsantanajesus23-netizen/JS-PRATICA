// 1. Recebe o produto como prop

import './CardProduto.css'


function CardProduto({produto, onClick}) {
    return(
        <div className="card-produto" onClick={onClick}>
            <div className="card-foto">📦</div>
            <div className="card-info">
                <p className="card-nome">{produto.nome}</p>
                <p className="card-preco">R$ {produto.preco.toFixed(2)}</p>
            </div>
        </div>
    )
}

export default CardProduto

