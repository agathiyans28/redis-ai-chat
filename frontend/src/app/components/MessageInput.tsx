interface MessageInputProps {
  value: string;
  onChange: (v: string) => void;
  onSend: () => void;
}

export default function MessageInput({ value, onChange, onSend }: MessageInputProps) {
  return (
    <div className="flex gap-2">
      <input
        className="flex-1 border rounded p-2"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Type a message..."
      />
      <button
        className="bg-blue-500 text-white px-4 rounded hover:bg-blue-600"
        onClick={onSend}
      >
        Send
      </button>
    </div>
  );
}
