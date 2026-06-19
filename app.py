import streamlit as st
import os
from src.utils import read_file, list_python_files
from src.analyzer import analyze_code, calculate_complexity
from src.ai_agent import AIAgent

st.set_page_config(page_title="AI Code Quality & Testing System", layout="wide")

st.title("🛡️ AI-Based Automated Software Testing & Code Quality System")

# Sidebar for Configuration
st.sidebar.header("Configuration")
api_key = st.sidebar.text_input("OpenAI API Key (Optional)", type="password", help="Leave empty to use Mock AI Agent.")
agent = AIAgent(api_key if api_key else None)

# Input Method Selection
input_method = st.sidebar.radio("Select Input Method", ("Upload File", "Paste Code", "Select Directory"))

code_content = ""
file_name = "uploaded_script.py"

if input_method == "Upload File":
    uploaded_file = st.file_uploader("Upload a Python file", type=["py"])
    if uploaded_file is not None:
        code_content = uploaded_file.getvalue().decode("utf-8")
        file_name = uploaded_file.name

elif input_method == "Paste Code":
    code_content = st.text_area("Paste your Python code here", height=300)

elif input_method == "Select Directory":
    directory = st.text_input("Enter Directory Path")
    if directory and os.path.exists(directory):
        files = list_python_files(directory)
        selected_file = st.selectbox("Select a file to analyze", files)
        if selected_file:
            code_content = read_file(selected_file)
            file_name = os.path.basename(selected_file)
    elif directory:
        st.error("Directory not found.")

if code_content:
    st.subheader(f"Analyzing: {file_name}")
    
    col1, col2 = st.columns(2)
    
    with col1:
        st.info("📊 Static Analysis (Pylint)")
        if st.button("Run Static Analysis"):
            analysis = analyze_code(code_content)
            if "error" in analysis:
                st.error(f"Error: {analysis['error']}")
            else:
                st.metric("Code Quality Score", analysis['score'])
                st.text_area("Detailed Report", analysis['report'], height=200)

    with col2:
        st.info("🔄 Complexity Analysis (Radon)")
        if st.button("Calculate Complexity"):
            complexity = calculate_complexity(code_content)
            if complexity and "error" in complexity[0]:
                st.error(f"Error: {complexity[0]['error']}")
            else:
                st.dataframe(complexity)

    st.markdown("---")
    st.subheader("🤖 AI-Powered Features")
    
    ai_col1, ai_col2 = st.columns(2)
    
    with ai_col1:
        st.info("🧪 Generate Test Cases")
        if st.button("Generate Tests"):
            with st.spinner("Generating test cases..."):
                test_cases = agent.generate_test_cases(code_content)
                st.code(test_cases, language="python")

    with ai_col2:
        st.info("💡 Code Insights & Improvements")
        if st.button("Get Insights"):
            with st.spinner("Analyzing code for insights..."):
                # We run a quick analysis to provide context to the AI
                pre_analysis = analyze_code(code_content)
                insights = agent.generate_insights(code_content, pre_analysis.get('report', 'No report available'))
                st.markdown(insights)

else:
    st.info("Please provide Python code to analyze.")
