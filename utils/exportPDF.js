import jsPDF from 'jspdf';

export function exportChatToPDF(messages, fileName) {
  const pdf = new jsPDF();
  let y = 20;
  const pageHeight = pdf.internal.pageSize.height;
  const margin = 20;
  const lineHeight = 7;

  pdf.setFontSize(16);
  pdf.text('WhatsApp Chat Export', margin, y);
  y += 15;
  
  pdf.setFontSize(12);
  pdf.text(`File: ${fileName}`, margin, y);
  y += 10;
  
  pdf.setFontSize(10);

  messages.forEach((message, index) => {
    if (y > pageHeight - 20) {
      pdf.addPage();
      y = 20;
    }

    if (message.isSystem) {
      pdf.setTextColor(150, 150, 150);
      pdf.text(message.content, margin, y);
    } else {
      const sender = message.isSentByMe ? 'You' : message.sender;
      const text = `${message.timestamp} - ${sender}: ${message.content}`;
      
      if (message.isSentByMe) {
        pdf.setTextColor(37, 211, 102);
      } else {
        pdf.setTextColor(0, 0, 0);
      }
      
      const lines = pdf.splitTextToSize(text, 170);
      pdf.text(lines, margin, y);
      y += (lines.length - 1) * lineHeight;
    }
    
    y += lineHeight;
  });

  pdf.save(`${fileName.replace('.txt', '')}.pdf`);
}