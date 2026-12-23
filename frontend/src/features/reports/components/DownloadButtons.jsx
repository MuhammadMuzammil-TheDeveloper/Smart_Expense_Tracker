import { FileSpreadsheet, FileText } from 'lucide-react';
import { useState } from 'react';
import Message from '../../../components/Message.jsx';
import { fetchReportFile } from '../services/reportService.js';

const formats = [
  { format: 'pdf', label: 'Download PDF', Icon: FileText, className: 'button-primary' },
  { format: 'csv', label: 'Download CSV', Icon: FileSpreadsheet, className: 'button-secondary' },
];

// The API needs the login token, so the file cannot be a plain link:
// it is fetched first and then handed to the browser.
const saveFile = (blob, fileName) => {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  link.click();
  // Some browsers read the file a moment later.
  setTimeout(() => URL.revokeObjectURL(url), 10000);
};

const DownloadButtons = ({ report: { from, to, fileName }, disabled, onDownloaded }) => {
  const [pendingFormat, setPendingFormat] = useState(null);
  const [error, setError] = useState('');

  const handleDownload = async (format) => {
    setPendingFormat(format);
    setError('');
    try {
      const fullName = `${fileName}.${format}`;
      saveFile(await fetchReportFile({ from, to }, format), fullName);
      onDownloaded(`Downloaded ${fullName}`);
    } catch (downloadError) {
      setError(downloadError.message);
    } finally {
      setPendingFormat(null);
    }
  };

  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap gap-3">
        {formats.map(({ format, label, Icon, className }) => (
          <button
            key={format}
            type="button"
            onClick={() => handleDownload(format)}
            disabled={disabled || pendingFormat !== null}
            className={className}
          >
            <Icon aria-hidden="true" className="size-5" />
            {pendingFormat === format ? 'Preparing file' : label}
          </button>
        ))}
      </div>
      {error && <Message tone="error">The report could not be downloaded. {error}</Message>}
    </div>
  );
};

export default DownloadButtons;
