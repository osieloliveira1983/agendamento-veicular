import pandas as pd
import mysql.connector
import streamlit as st
import plotly.express as px
import numpy as np
import streamlit as st

# --------------------------
# Configuração da página
# --------------------------
st.set_page_config(page_title="Dashboard de Agendamentos", page_icon="📊", layout="wide")
st.title("📅 Dashboard de Agendamentos")

# --------------------------
# Conexão com MySQL
# --------------------------
try:
    con = mysql.connector.connect(
        host="localhost",
        user="root",
        password="",
        database="projetoFinal"
    )

    # Consulta com JOINs para trazer nomes de cliente, veículo e funcionário
    query = """
    SELECT 
        a.id AS agendamento_id,
        a.dataagendamento AS data,
        a.nomeservico AS servico,
        a.status,
        a.observacoes,
        c.id AS cliente_id,
        c.nome AS cliente_nome,
        v.id AS veiculo_id,
        v.modelo AS veiculo_modelo,
        v.placacavalo AS veiculo_placa,
        f.id AS funcionario_id,
        f.nome AS funcionario_nome,
        t.id AS transportadora_id,
        t.nome AS transportadora_nome
    FROM agendamento a
    LEFT JOIN cliente c ON a.clienteid = c.id
    LEFT JOIN veiculo v ON a.veiculoid = v.id
    LEFT JOIN funcionario f ON a.funcionarioid = f.id
    LEFT JOIN transportadora t ON a.transportadoraid = t.id
    """
    df = pd.read_sql(query, con)
    con.close()
    
except Exception as e:
    st.error(f"Erro na conexão com o banco de dados: {e}")
    st.stop()

# --------------------------
# DEBUG: Verificar dados brutos
# --------------------------
st.sidebar.header("🔍 Debug - Dados Brutos")
st.sidebar.write(f"Total de agendamentos na base: {len(df)}")

# Verificar valores nulos
st.sidebar.write("Valores nulos por coluna:")
null_counts = df.isnull().sum()
for col, count in null_counts.items():
    if count > 0:
        st.sidebar.write(f"- {col}: {count} nulos")

# --------------------------
# Processar dados
# --------------------------
# Converter data
df["data"] = pd.to_datetime(df["data"], errors='coerce')

# Preencher valores nulos para evitar problemas nos filtros
df["cliente_id"] = df["cliente_id"].fillna(-1)
df["veiculo_id"] = df["veiculo_id"].fillna(-1)
df["funcionario_id"] = df["funcionario_id"].fillna(-1)
df["cliente_nome"] = df["cliente_nome"].fillna("Cliente não informado")
df["veiculo_modelo"] = df["veiculo_modelo"].fillna("Veículo não informado")
df["veiculo_placa"] = df["veiculo_placa"].fillna("Placa não informada")
df["funcionario_nome"] = df["funcionario_nome"].fillna("Funcionário não informado")
df["servico"] = df["servico"].fillna("Serviço não informado")
df["status"] = df["status"].fillna("Status não informado")
df["observacoes"] = df["observacoes"].fillna("")

# --------------------------
# Filtros interativos
# --------------------------
st.sidebar.header("🔍 Filtros")

# 🔸 Filtro de cliente (mostrar "ID - Nome")
clientes = df[["cliente_id", "cliente_nome"]].drop_duplicates()
clientes["cliente_label"] = clientes["cliente_id"].astype(str) + " - " + clientes["cliente_nome"]
cliente_selecionado = st.sidebar.multiselect(
    "Selecione o(s) cliente(s):",
    options=clientes["cliente_label"].tolist(),
    default=clientes["cliente_label"].tolist()
)

# Obter apenas os IDs dos clientes selecionados (incluindo -1 para registros sem cliente)
clientes_filtrados = []
for cliente_label in cliente_selecionado:
    cliente_id = cliente_label.split(" - ")[0]
    try:
        clientes_filtrados.append(int(cliente_id))
    except ValueError:
        clientes_filtrados.append(cliente_id)

# 🔸 Filtro de serviço
servicos = sorted(df["servico"].unique())
servico_selecionado = st.sidebar.multiselect(
    "Selecione o(s) serviço(s):",
    options=servicos,
    default=servicos
)

# 🔸 Filtro de status
status_options = sorted(df["status"].unique())
status_selecionado = st.sidebar.multiselect(
    "Selecione o(s) status:",
    options=status_options,
    default=status_options
)

# 🔸 Filtro de veículo (mostrar "ID - Modelo - Placa")
veiculos = df[["veiculo_id", "veiculo_modelo", "veiculo_placa"]].drop_duplicates()
veiculos["veiculo_label"] = veiculos["veiculo_id"].astype(str) + " - " + veiculos["veiculo_modelo"] + " - " + veiculos["veiculo_placa"]
veiculo_selecionado = st.sidebar.multiselect(
    "Selecione o(s) veículo(s):",
    options=veiculos["veiculo_label"].tolist(),
    default=veiculos["veiculo_label"].tolist()
)

# Obter IDs dos veículos selecionados
veiculos_filtrados = []
for veiculo_label in veiculo_selecionado:
    veiculo_id = veiculo_label.split(" - ")[0]
    try:
        veiculos_filtrados.append(int(veiculo_id))
    except ValueError:
        veiculos_filtrados.append(veiculo_id)

# 🔸 Filtro de funcionário (mostrar "ID - Nome")
funcionarios = df[["funcionario_id", "funcionario_nome"]].drop_duplicates()
funcionarios["funcionario_label"] = funcionarios["funcionario_id"].astype(str) + " - " + funcionarios["funcionario_nome"]
funcionario_selecionado = st.sidebar.multiselect(
    "Selecione o(s) funcionário(s):",
    options=funcionarios["funcionario_label"].tolist(),
    default=funcionarios["funcionario_label"].tolist()
)

# Obter IDs dos funcionários selecionados
funcionarios_filtrados = []
for funcionario_label in funcionario_selecionado:
    funcionario_id = funcionario_label.split(" - ")[0]
    try:
        funcionarios_filtrados.append(int(funcionario_id))
    except ValueError:
        funcionarios_filtrados.append(funcionario_id)

# 🔸 Filtro de intervalo de datas
data_min = df["data"].min()
data_max = df["data"].max()

# Verificar se as datas são válidas
if pd.isna(data_min) or pd.isna(data_max):
    st.warning("⚠️ Datas inválidas encontradas. Usando datas padrão.")
    data_min = pd.to_datetime('2023-01-01')
    data_max = pd.to_datetime('2025-12-31')

intervalo_datas = st.sidebar.date_input(
    "Selecione o intervalo de datas:",
    value=[data_min.date(), data_max.date()],
    min_value=data_min.date(),
    max_value=data_max.date()
)

# Converter datas para Timestamp
if len(intervalo_datas) == 2:
    inicio = pd.to_datetime(intervalo_datas[0])
    fim = pd.to_datetime(intervalo_datas[1])
else:
    inicio = pd.to_datetime(data_min)
    fim = pd.to_datetime(data_max)

# Ajustar fim para incluir todo o dia
fim = fim + pd.Timedelta(days=1) - pd.Timedelta(seconds=1)

# --------------------------
# Aplicar filtros
# --------------------------
try:
    df_filtrado = df[
        (df["cliente_id"].isin(clientes_filtrados)) &
        (df["servico"].isin(servico_selecionado)) &
        (df["status"].isin(status_selecionado)) &
        (df["veiculo_id"].isin(veiculos_filtrados)) &
        (df["funcionario_id"].isin(funcionarios_filtrados)) &
        (df["data"].between(inicio, fim))
    ]
    
    st.sidebar.success(f"✅ Filtros aplicados: {len(df_filtrado)} agendamentos")
    
except Exception as e:
    st.error(f"Erro ao aplicar filtros: {e}")
    df_filtrado = df  # Fallback para mostrar todos os dados

# --------------------------
# Métricas principais
# --------------------------
col1, col2, col3, col4 = st.columns(4)

total_agendamentos = len(df_filtrado)
qtd_clientes = df_filtrado["cliente_id"].nunique()
qtd_servicos = df_filtrado["servico"].nunique()

# Contagem de agendamentos por status (ajustado para incluir mais status ativos)
status_ativos = ["Confirmado", "Concluído", "Em andamento", "Agendado", "Em execução"]
agendamentos_confirmados = df_filtrado[df_filtrado["status"].isin(status_ativos)]["agendamento_id"].count()

col1.metric("📅 Total de Agendamentos", total_agendamentos)
col2.metric("👥 Clientes Únicos", qtd_clientes)
col3.metric("🔧 Serviços Diferentes", qtd_servicos)
col4.metric("✅ Agendamentos Ativos", agendamentos_confirmados)

# --------------------------
# Gráficos
# --------------------------
if not df_filtrado.empty:
    st.subheader("📊 Agendamentos por Serviço")
    agendamentos_servico = df_filtrado.groupby("servico")["agendamento_id"].count().reset_index()
    if not agendamentos_servico.empty:
        st.bar_chart(agendamentos_servico.set_index("servico"))
    else:
        st.info("Nenhum dado para exibir no gráfico de serviços")

    st.subheader("📈 Evolução de Agendamentos por Data")
    agendamentos_data = df_filtrado.groupby("data")["agendamento_id"].count().reset_index()
    if not agendamentos_data.empty:
        st.line_chart(agendamentos_data.set_index("data"))
    else:
        st.info("Nenhum dado para exibir no gráfico temporal")

    # --------------------------
    # Gráfico de Pizza - Agendamentos por Serviço
    # --------------------------
    st.subheader("🥧 Distribuição de Agendamentos por Serviço")
    agendamentos_servico_pizza = df_filtrado.groupby("servico")["agendamento_id"].count().reset_index()
    agendamentos_servico_pizza.columns = ["servico", "quantidade"]

    if not agendamentos_servico_pizza.empty:
        fig_pizza_servico = px.pie(
            agendamentos_servico_pizza,
            values="quantidade",
            names="servico",
            title="Distribuição de Agendamentos por Serviço"
        )

        fig_pizza_servico.update_traces(
            textposition='outside',
            textinfo='label+percent',
            hovertemplate='<b>%{label}</b><br>%{value} agendamentos<br>%{percent}<extra></extra>',
            pull=[0.05] * len(agendamentos_servico_pizza)
        )

        st.plotly_chart(fig_pizza_servico, use_container_width=True)
    else:
        st.info("Nenhum dado para exibir no gráfico de pizza de serviços")

    # --------------------------
    # Gráfico de Pizza - Agendamentos por Status
    # --------------------------
    st.subheader("🥧 Distribuição de Agendamentos por Status")

    agendamentos_status_pizza = df_filtrado.groupby("status")["agendamento_id"].count().reset_index()
    agendamentos_status_pizza.columns = ["status", "quantidade"]

    if not agendamentos_status_pizza.empty:
        fig_pizza_status = px.pie(
            agendamentos_status_pizza,
            values="quantidade",
            names="status",
            title="Distribuição de Agendamentos por Status",
            color="status",
            color_discrete_map={
                'Confirmado': '#2E8B57',
                'Concluído': '#1E90FF', 
                'Pendente': '#FFD700',
                'Cancelado': '#DC143C',
                'Em andamento': '#FF8C00',
                'Agendado': '#9370DB'
            }
        )

        fig_pizza_status.update_traces(
            textposition='outside',
            textinfo='label+percent',
            hovertemplate='<b>%{label}</b><br>%{value} agendamentos<br>%{percent}<extra></extra>'
        )

        st.plotly_chart(fig_pizza_status, use_container_width=True)
    else:
        st.info("Nenhum dado para exibir no gráfico de pizza de status")

    # --------------------------
    # Gráfico de Barras - Agendamentos por Cliente
    # --------------------------
    st.subheader("👥 Agendamentos por Cliente (Top 10)")
    agendamentos_cliente = df_filtrado.groupby("cliente_nome")["agendamento_id"].count().reset_index()
    agendamentos_cliente.columns = ["cliente", "quantidade"]
    agendamentos_cliente = agendamentos_cliente.sort_values("quantidade", ascending=False).head(10)

    if not agendamentos_cliente.empty:
        st.bar_chart(agendamentos_cliente.set_index("cliente"))
    else:
        st.info("Nenhum dado para exibir no gráfico de clientes")

else:
    st.warning("⚠️ Nenhum dado encontrado com os filtros aplicados.")

# --------------------------
# Tabela de dados filtrados
# --------------------------
st.subheader("📋 Detalhamento dos Agendamentos Filtrados")

if not df_filtrado.empty:
    # Formatar coluna de data para exibição
    df_exibicao = df_filtrado.copy()
    df_exibicao["data"] = df_exibicao["data"].dt.strftime("%d/%m/%Y %H:%M")

    # Selecionar e renomear colunas para exibição
    colunas_exibicao = {
        "data": "📅 Data",
        "cliente_nome": "👥 Cliente",
        "veiculo_modelo": "🚛 Modelo do Veículo", 
        "veiculo_placa": "🔢 Placa do Veículo",
        "servico": "🔧 Serviço",
        "funcionario_nome": "👨‍💼 Funcionário",
        "status": "📊 Status",
        "observacoes": "📝 Observações"
    }
    
    # Criar DataFrame para exibição apenas com colunas selecionadas
    df_display = df_exibicao[list(colunas_exibicao.keys())].rename(columns=colunas_exibicao)
    
    # Aplicar estilo à tabela
    st.dataframe(
        df_display,
        use_container_width=True,
        height=400
    )

    # Botão para download
    csv = df_filtrado.to_csv(index=False, encoding='utf-8', sep=';')
    st.download_button(
        "⬇️ Baixar relatório CSV", 
        csv, 
        "relatorio_agendamentos.csv", 
        "text/csv; utf-8",
    )

    # --------------------------
    # Estatísticas adicionais
    # --------------------------
    st.subheader("📈 Estatísticas Adicionais")

    col1, col2 = st.columns(2)

    with col1:
        st.write("**Distribuição por Status:**")
        contagem_status = df_filtrado["status"].value_counts()
        for status, count in contagem_status.items():
            st.write(f"- {status}: {count} agendamentos")

    with col2:
        st.write("**Serviços Mais Solicitados:**")
        contagem_servicos = df_filtrado["servico"].value_counts().head(5)
        for servico, count in contagem_servicos.items():
            st.write(f"- {servico}: {count} agendamentos")
else:
    st.info("Nenhum dado para exibir na tabela.")

# --------------------------
# Rodapé
# --------------------------
st.markdown("----")

col1, col2, col3, col4, col5 = st.columns([1, 1, 2, 1, 1])
with col3:
    st.image(r"C:\Users\Oziel\Desktop\APP CURSO\curso\projeto-final-2025\projeto-final-2025\public\images\vialog.png", 
            width=180)
    st.markdown("<div style='text-align:'>Desenvolvido por Osiel José de Oliveira</div>", 
                unsafe_allow_html=True)

st.markdown("----")