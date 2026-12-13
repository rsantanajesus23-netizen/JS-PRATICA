import './Detalhe.css'

function Detalhe ({produto, onVoltar}) {
    return(
        <div className="card-detalhe"> 
        <button onClick={onVoltar}> ← Voltar</button>
            <div className="detalhe-foto">📦</div>
            <p className="detalhe-nome">{produto.nome}</p>
            <p className="detalhe-preco"> R$ {produto.preco.toFixed(2)}</p>
        </div>
    )
}

export default Detalhe