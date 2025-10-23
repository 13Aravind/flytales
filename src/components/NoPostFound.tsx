import { FileX } from 'lucide-react';

interface NoPostFoundProps {
  message?: string;
  icon?: React.ReactNode;
  actionText?: string;
  actionLink?: string;
}

const NoPostFound = ({ 
  message = "No content found.", 
  icon,
  actionText,
  actionLink 
}: NoPostFoundProps) => {
  return (
    <div className="text-center py-12 bg-white rounded-2xl shadow-lg">
      <div className="mb-4">
        {icon || <FileX className="h-16 w-16 text-gray-300 mx-auto" />}
      </div>
      <h2 className="text-2xl font-semibold text-gray-600 mb-2">{message}</h2>
      {actionText && actionLink && (
        <a
          href={actionLink}
          className="inline-flex items-center px-6 py-3 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition duration-300 mt-4"
        >
          {actionText}
        </a>
      )}
    </div>
  );
};

export default NoPostFound;