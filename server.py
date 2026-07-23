import os
import tempfile
from flask import Flask, request, jsonify
from flask_cors import CORS
from ringglabs.stt import Client

app = Flask(__name__)
CORS(app)

@app.route('/api/transcribe', methods=['POST'])
def transcribe():
    # Check for authorization header or local system env variables
    api_key = request.headers.get('Authorization')
    if api_key and api_key.startswith('Bearer '):
        api_key = api_key.split(' ')[1]
        
    if not api_key or api_key == 'undefined':
        api_key = os.environ.get('RINGGLABS_API_KEY') or os.environ.get('VITE_ASR_API_KEY')

    if not api_key:
        return jsonify({'error': 'Ringglabs STT API Key is missing. Configure it in settings or environment.'}), 400

    if 'file' not in request.files:
        return jsonify({'error': 'No file part in the request.'}), 400

    file = request.files['file']
    if file.filename == '':
        return jsonify({'error': 'No selected file.'}), 400

    # Save audio stream to temp wav file
    temp_fd, temp_path = tempfile.mkstemp(suffix='.wav')
    os.close(temp_fd)
    
    try:
        file.save(temp_path)
        # Transcribe with ringglabs STT client
        with Client(api_key=api_key) as client:
            result = client.transcribe(temp_path, language="en")
            transcription = result.transcription
        return jsonify({'transcription': transcription})
    except Exception as e:
        print("Transcription Error:", e)
        return jsonify({'error': str(e)}), 500
    finally:
        if os.path.exists(temp_path):
            try:
                os.remove(temp_path)
            except Exception:
                pass

if __name__ == '__main__':
    # Load env file manually if present
    if os.path.exists('.env'):
        with open('.env') as f:
            for line in f:
                if '=' in line and not line.startswith('#'):
                    k, v = line.strip().split('=', 1)
                    os.environ[k] = v

    print("Parakeet AI Python STT Server running on port 5000...")
    app.run(port=5000, debug=True)
