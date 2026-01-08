
import React from 'react';
import { JiraAttachment } from "@/types/jira";

interface ADFRendererProps {
  node: any;
  attachments?: JiraAttachment[];
}

export function ADFRenderer({ node, attachments }: ADFRendererProps) {
  if (!node) return null;

  switch (node.type) {
    case 'doc':
      return (
        <div className="adf-doc">
          {node.content?.map((child: any, index: number) => (
            <ADFRenderer key={index} node={child} attachments={attachments} />
          ))}
        </div>
      );

    case 'paragraph':
      return (
        <p className="mb-2">
          {node.content ? (
            node.content.map((child: any, index: number) => (
              <ADFRenderer key={index} node={child} attachments={attachments} />
            ))
          ) : (
            <br />
          )}
        </p>
      );

    case 'text':
      let textContent = node.text;
      
      if (node.marks) {
        node.marks.forEach((mark: any) => {
          switch (mark.type) {
            case 'strong':
              textContent = <strong key="strong">{textContent}</strong>;
              break;
            case 'em':
              textContent = <em key="em">{textContent}</em>;
              break;
            case 'code':
              textContent = <code key="code" className="bg-slate-100 px-1 py-0.5 rounded text-sm font-mono">{textContent}</code>;
              break;
            case 'strike': // Strikethrough
               textContent = <s key="strike">{textContent}</s>;
               break;
            case 'link':
              textContent = (
                <a 
                  key="link" 
                  href={mark.attrs.href} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-blue-600 hover:underline"
                >
                  {textContent}
                </a>
              );
              break;
             case 'textColor':
                 textContent = (
                     <span key="textColor" style={{ color: mark.attrs.color }}>{textContent}</span>
                 )
                 break;
          }
        });
      }
      return <>{textContent}</>;

    case 'bulletList':
      return (
        <ul className="list-disc pl-5 mb-2">
          {node.content?.map((child: any, index: number) => (
            <ADFRenderer key={index} node={child} attachments={attachments} />
          ))}
        </ul>
      );

    case 'orderedList':
      return (
        <ol className="list-decimal pl-5 mb-2">
          {node.content?.map((child: any, index: number) => (
            <ADFRenderer key={index} node={child} attachments={attachments} />
          ))}
        </ol>
      );

    case 'listItem':
      return (
        <li>
          {node.content?.map((child: any, index: number) => (
            <ADFRenderer key={index} node={child} attachments={attachments} />
          ))}
        </li>
      );

    case 'mediaSingle':
       // Wrapper for media
       return (
         <div className={`my-4 ${node.attrs?.layout === 'full-width' ? 'w-full' : 'max-w-xl'}`}>
            {node.content?.map((child: any, index: number) => (
              <ADFRenderer key={index} node={child} attachments={attachments} />
            ))}
         </div>
       );

    case 'media':
        // Find the attachment
        const attachmentId = node.attrs?.id;
        const attachment = attachments?.find(a => a.id === attachmentId);

        if (attachment) {
            // Use our proxy
            return (
                <img 
                    src={`/api/proxy-image?url=${encodeURIComponent(attachment.content)}`}
                    alt={attachment.filename}
                    className="rounded border shadow-sm max-w-full h-auto"
                />
            )
        }
        
        // Fallback if not found in attachments list (might happen if attachment list isn't passed)
        return (
            <div className="p-4 bg-slate-100 rounded border text-slate-500 text-sm">
                Attachment {attachmentId} not found or failed to load.
            </div>
        );
    
    case 'codeBlock':
        return (
             <pre className="bg-slate-900 text-slate-50 p-3 rounded-md overflow-x-auto text-sm my-2">
                <code>
                    {node.content?.map((child: any, index: number) => child.text).join('')}
                </code>
             </pre>
        )

    case 'heading':
      const level = node.attrs?.level || 1;
      const HeadingTag = `h${level}` as React.ElementType;
      const className: Record<number, string> = {
          1: "text-2xl font-bold mt-4 mb-2",
          2: "text-xl font-bold mt-3 mb-2",
          3: "text-lg font-semibold mt-3 mb-1",
          4: "text-base font-semibold mt-2",
          5: "text-sm font-semibold mt-2",
          6: "text-xs font-semibold mt-2 uppercase"
      };
      
      const headingClass = className[level] || "";

      return (
        <HeadingTag className={headingClass}>
          {node.content?.map((child: any, index: number) => (
            <ADFRenderer key={index} node={child} attachments={attachments} />
          ))}
        </HeadingTag>
      );

    default:
    //   console.warn("ADFRenderer: Unknown node type", node.type);
      return null;
  }
}
