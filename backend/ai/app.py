from flask import Flask, request, jsonify
from sentence_transformers import SentenceTransformer
from transformers import pipeline
from transformers import AutoTokenizer, AutoModelForQuestionAnswering
from transformers import AutoModelForSequenceClassification
import torch
import nltk
from collections import Counter

nltk.download('punkt_tab')

app = Flask(__name__)

# Load models
embedder = SentenceTransformer('all-MiniLM-L6-v2')
summarizer = pipeline("summarization", model="facebook/bart-large-cnn")
qa_tokenizer = AutoTokenizer.from_pretrained("deepset/roberta-base-squad2")
qa_model = AutoModelForQuestionAnswering.from_pretrained("deepset/roberta-base-squad2")
sentiment_model = pipeline("sentiment-analysis")

@app.route('/embedding', methods=['POST'])
def embedding():
    data = request.json
    text = data.get("text", "")
    if not text:
        return jsonify({"error": "No text provided"}), 400
    vector = embedder.encode(text).tolist()
    return jsonify({"embedding": vector})

@app.route('/summarize', methods=['POST'])
def summarize():
    data = request.json
    messages = data.get("messages", [])
    if not messages:
        return jsonify({"error": "No messages provided"}), 400
    conversation = "\n".join(messages)
    summary = summarizer(conversation, max_length=100, min_length=30, do_sample=False)
    return jsonify({"summary": summary[0]['summary_text']})

@app.route('/ask', methods=['POST'])
def ask():
    data = request.json
    context = data.get("context", "")
    question = data.get("question", "")
    if not context or not question:
        return jsonify({"error": "Context and question are required"}), 400
    inputs = qa_tokenizer(question, context, return_tensors="pt")
    with torch.no_grad():
        outputs = qa_model(**inputs)
        answer_start = torch.argmax(outputs.start_logits)
        answer_end = torch.argmax(outputs.end_logits) + 1
        answer = qa_tokenizer.convert_tokens_to_string(
            qa_tokenizer.convert_ids_to_tokens(inputs["input_ids"][0][answer_start:answer_end])
        )
    return jsonify({"answer": answer})

@app.route('/analytics', methods=['POST'])
def analytics():
    data = request.json
    messages = data.get("messages", [])
    if not messages:
        return jsonify({"error": "No messages provided"}), 400
    text = " ".join(messages)

    # Sentiment
    sentiment_result = sentiment_model(text[:512])[0]
    sentiment = sentiment_result['label'].lower()

    # Keyword extraction
    words = nltk.word_tokenize(text)
    freq = Counter([w.lower() for w in words if w.isalnum()])
    keywords = [word for word, _ in freq.most_common(5)]

    return jsonify({"sentiment": sentiment, "keywords": keywords})

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=8000)
