/**
 * Medical Report Editor - TypeScript Type Definitions
 * @version 1.0.0
 */

/**
 * Medical Report Editor Web Component
 * A rich text editor for creating medical reports with A4 page layout
 */
export class MedicalReportEditor extends HTMLElement {
  /**
   * Get the HTML content of the editor
   * @returns The HTML content as a string
   */
  getContent(): string;

  /**
   * Set the HTML content of the editor
   * @param html - The HTML content to set
   */
  setContent(html: string): void;

  /**
   * Clear all content and reset the editor to initial state
   */
  clear(): void;

  /**
   * Export the editor content as JSON with timestamp
   * @returns Object containing content and timestamp
   */
  exportToJSON(): {
    content: string;
    timestamp: string;
  };
}

/**
 * JSX/TSX support for React/Preact
 */
declare global {
  namespace JSX {
    interface IntrinsicElements {
      'medical-report-editor': React.DetailedHTMLProps<
        React.HTMLAttributes<MedicalReportEditor>,
        MedicalReportEditor
      >;
    }
  }
}

/**
 * Custom element registration
 */
declare global {
  interface HTMLElementTagNameMap {
    'medical-report-editor': MedicalReportEditor;
  }
}

export default MedicalReportEditor;
