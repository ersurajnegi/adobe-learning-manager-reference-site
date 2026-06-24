/*
Copyright 2021 Adobe. All rights reserved.
This file is licensed to you under the Apache License, Version 2.0 (the "License");
you may not use this file except in compliance with the License. You may obtain a copy
of the License at http://www.apache.org/licenses/LICENSE-2.0

Unless required by applicable law or agreed to in writing, software distributed under
the License is distributed on an "AS IS" BASIS, WITHOUT WARRANTIES OR REPRESENTATIONS
OF ANY KIND, either express or implied. See the License for the specific language
governing permissions and limitations under the License.
*/

// Inline SVG icons are mocked to identifiable divs so tests can assert which icon is shown.
jest.mock('@utils/inline_svg', () => ({
  FILE_UPLOAD_ICON: () => <div data-testid="icon-upload" />,
  FILE_UPLOAD_LOADING_ICON: () => <div data-testid="icon-loading" />,
  FILE_UPLOADED_IMAGE_ICON: () => <div data-testid="icon-image" />,
  FILE_UPLOADED_PDF_ICON: () => <div data-testid="icon-pdf" />,
  FILE_UPLOADED_DOC_ICON: () => <div data-testid="icon-doc" />,
  FILE_UPLOAD_GENERIC_FILE_TYPE_ICON: () => <div data-testid="icon-generic" />,
}));

jest.mock('@utils/translationService', () => ({
  GetTranslation: jest.fn((key: string) => key),
}));

jest.mock('@components/ExternalLearning/externalLearningConstants', () => ({
  ACCEPTED_FILE_TYPES: ['application/pdf', 'image/jpeg', 'image/png'],
  safeGetFileName: jest.fn((url: string) => url.split('/').pop() || ''),
  getLocalizedRecord: jest.fn(() => ''),
}));

jest.mock('react-aria-components', () => ({
  DropZone: ({ children }: any) => <div>{children}</div>,
  FileTrigger: ({ children }: any) => <>{children}</>,
  Button: ({ children, isDisabled, className }: any) => (
    <button disabled={!!isDisabled} className={className}>
      {children}
    </button>
  ),
}));

jest.mock('@adobe/react-spectrum', () => ({
  Checkbox: () => null,
  DatePicker: () => null,
  DateRangePicker: () => null,
  Item: () => null,
  Picker: () => null,
  Radio: () => null,
  RadioGroup: () => null,
  TextField: ({ onChange, value, 'aria-label': ariaLabel, inputMode }: any) => (
    <input
      aria-label={ariaLabel}
      value={value ?? ''}
      inputMode={inputMode}
      onChange={e => onChange?.(e.target.value)}
    />
  ),
}));

import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import ExternalLearningFormFields from '@components/ExternalLearning/ExternalLearningFormFields';
import * as translationService from '@utils/translationService';
import * as constants from '@components/ExternalLearning/externalLearningConstants';

const mockGetTranslation = translationService.GetTranslation as jest.MockedFunction<
  typeof translationService.GetTranslation
>;
const mockSafeGetFileName = constants.safeGetFileName as jest.MockedFunction<
  typeof constants.safeGetFileName
>;

// resetMocks: true in jest.config.js wipes implementations between tests; restore them here.
beforeEach(() => {
  mockGetTranslation.mockImplementation((key: string) => key);
  mockSafeGetFileName.mockImplementation((url: string) => url.split('/').pop() || '');
});

function makeFileUploadField(): any {
  return {
    id: 'attachments',
    type: 'FILE_UPLOAD',
    enabled: true,
    mandatory: false,
    label: 'alm.externallearning.attachments',
    description: '',
    editable: true,
    order: 0,
    default: false,
  };
}

function makeForm(): any {
  return {
    enabled: true,
    updatedAt: '',
    coreFields: [makeFileUploadField()],
    customFields: [],
  };
}

function makeState(overrides: any = {}): any {
  return {
    formValues: {},
    dateTypes: {},
    setDateTypes: jest.fn(),
    fileNames: {},
    fileErrors: {},
    scoreError: '',
    setScoreError: jest.fn(),
    submissionUrl: '',
    isUploading: false,
    fieldErrors: {},
    setFieldValue: jest.fn(),
    handleFiles: jest.fn(),
    ...overrides,
  };
}

describe('ExternalLearningFormFields – FILE_UPLOAD render branches', () => {
  it('default_showsUploadIconDragDropTextAndBrowseButton', () => {
    render(<ExternalLearningFormFields form={makeForm()} state={makeState()} />);
    expect(screen.getByTestId('icon-upload')).toBeInTheDocument();
    expect(screen.getByText('text.externallearning.dragDropFile')).toBeInTheDocument();
    expect(screen.getByText('text.externallearning.browseFiles')).toBeInTheDocument();
    expect(screen.getByText('text.externallearning.supportedFormats')).toBeInTheDocument();
  });

  it('default_noUploadingOrReplaceButton', () => {
    render(<ExternalLearningFormFields form={makeForm()} state={makeState()} />);
    expect(screen.queryByText('text.externallearning.file.uploading')).toBeNull();
    expect(screen.queryByText('text.externallearning.replaceFile')).toBeNull();
  });

  it('isUploading_showsLoadingIconAndDisabledUploadingButton', () => {
    render(<ExternalLearningFormFields form={makeForm()} state={makeState({ isUploading: true })} />);
    expect(screen.getByTestId('icon-loading')).toBeInTheDocument();
    const btn = screen.getByText('text.externallearning.file.uploading').closest('button');
    expect(btn).toBeDisabled();
    expect(screen.getByText('text.externallearning.supportedFormats')).toBeInTheDocument();
  });

  it('isUploading_noFileNameParagraphWhenFileNamesNotSet', () => {
    render(<ExternalLearningFormFields form={makeForm()} state={makeState({ isUploading: true })} />);
    // fileNames is empty — the conditional <p> must not render an empty node
    expect(screen.queryByText('report.pdf')).toBeNull();
  });

  it('isUploading_fileNameParagraphShownWhenFileNamesSet', () => {
    render(
      <ExternalLearningFormFields
        form={makeForm()}
        state={makeState({ isUploading: true, fileNames: { attachments: ['report.pdf'] } })}
      />
    );
    expect(screen.getByText('report.pdf')).toBeInTheDocument();
  });

  it('isUploading_noBrowseOrReplaceButton', () => {
    render(<ExternalLearningFormFields form={makeForm()} state={makeState({ isUploading: true })} />);
    expect(screen.queryByText('text.externallearning.browseFiles')).toBeNull();
    expect(screen.queryByText('text.externallearning.replaceFile')).toBeNull();
  });

  it('isUploaded_showsFileNameAndReplaceButton', () => {
    render(
      <ExternalLearningFormFields
        form={makeForm()}
        state={makeState({ fileNames: { attachments: ['report.pdf'] } })}
      />
    );
    expect(screen.getByText('report.pdf')).toBeInTheDocument();
    expect(screen.getByText('text.externallearning.replaceFile')).toBeInTheDocument();
    expect(screen.getByText('text.externallearning.supportedFormats')).toBeInTheDocument();
  });

  it('isUploaded_noBrowseOrUploadingButton', () => {
    render(
      <ExternalLearningFormFields
        form={makeForm()}
        state={makeState({ fileNames: { attachments: ['report.pdf'] } })}
      />
    );
    expect(screen.queryByText('text.externallearning.browseFiles')).toBeNull();
    expect(screen.queryByText('text.externallearning.file.uploading')).toBeNull();
  });

  it('isUploaded_fileNameFromSubmissionUrlWhenFileNamesEmpty', () => {
    render(
      <ExternalLearningFormFields
        form={makeForm()}
        state={makeState({ submissionUrl: 'https://cdn.example.com/files/certificate.pdf' })}
      />
    );
    expect(screen.getByText('certificate.pdf')).toBeInTheDocument();
  });
});

function makeScoreField(): any {
  return {
    id: 'score',
    type: 'NUMBER',
    enabled: true,
    mandatory: false,
    label: 'alm.externallearning.score',
    description: '',
    editable: true,
    order: 0,
    default: false,
  };
}

function makeScoreForm(): any {
  return {
    enabled: true,
    updatedAt: '',
    coreFields: [makeScoreField()],
    customFields: [],
  };
}

describe('ExternalLearningFormFields – score field', () => {
  it('scoreField_rendersLabel', () => {
    render(<ExternalLearningFormFields form={makeScoreForm()} state={makeState()} />);
    expect(screen.getByText('alm.externallearning.score')).toBeInTheDocument();
  });

  it('scoreError_rendersOnlyParagraphTextNoIcon', () => {
    render(
      <ExternalLearningFormFields
        form={makeScoreForm()}
        state={makeState({ scoreError: 'text.externallearning.score.exceeded' })}
      />
    );
    const errorEl = screen.getByText('text.externallearning.score.exceeded');
    expect(errorEl.tagName).toBe('P');
    expect(errorEl.querySelector('svg')).toBeNull();
  });

  it('fieldError_onScore_rendersOnlyParagraphTextNoIcon', () => {
    render(
      <ExternalLearningFormFields
        form={makeScoreForm()}
        state={makeState({ fieldErrors: { score: 'This field is required' } })}
      />
    );
    const errorEl = screen.getByText('This field is required');
    expect(errorEl.tagName).toBe('P');
    expect(errorEl.querySelector('svg')).toBeNull();
  });

  it('achievedScore_acceptsNegativeValue_callsSetFieldValue', () => {
    const setFieldValue = jest.fn();
    render(
      <ExternalLearningFormFields
        form={makeScoreForm()}
        state={makeState({ setFieldValue })}
      />
    );
    const achievedInput = screen.getByRole('textbox', { name: 'alm.externallearning.score' });
    fireEvent.change(achievedInput, { target: { value: '-3' } });
    expect(setFieldValue).toHaveBeenCalledWith(
      'score',
      expect.objectContaining({ achievedScore: '-3' })
    );
  });

  it('achievedScore_rejectsNonNumericValue_doesNotCallSetFieldValue', () => {
    const setFieldValue = jest.fn();
    render(
      <ExternalLearningFormFields
        form={makeScoreForm()}
        state={makeState({ setFieldValue })}
      />
    );
    const achievedInput = screen.getByRole('textbox', { name: 'alm.externallearning.score' });
    fireEvent.change(achievedInput, { target: { value: 'abc' } });
    expect(setFieldValue).not.toHaveBeenCalled();
  });

  it('maxScore_rejectsNegativeValue_doesNotCallSetFieldValue', () => {
    const setFieldValue = jest.fn();
    render(
      <ExternalLearningFormFields
        form={makeScoreForm()}
        state={makeState({ setFieldValue })}
      />
    );
    const maxInput = screen.getByRole('textbox', {
      name: 'alm.externallearning.score max',
    });
    fireEvent.change(maxInput, { target: { value: '-10' } });
    expect(setFieldValue).not.toHaveBeenCalled();
  });

  it('validateScore_achievedGreaterThanMax_callsSetScoreError', () => {
    const setScoreError = jest.fn();
    render(
      <ExternalLearningFormFields
        form={makeScoreForm()}
        state={makeState({
          setScoreError,
          formValues: { score: { achievedScore: '', maxScore: '10' } },
        })}
      />
    );
    const achievedInput = screen.getByRole('textbox', { name: 'alm.externallearning.score' });
    fireEvent.change(achievedInput, { target: { value: '15' } });
    expect(setScoreError).toHaveBeenCalledWith('text.externallearning.score.exceeded');
  });

  it('validateScore_achievedLessThanMax_callsSetScoreErrorWithEmptyString', () => {
    const setScoreError = jest.fn();
    render(
      <ExternalLearningFormFields
        form={makeScoreForm()}
        state={makeState({
          setScoreError,
          formValues: { score: { achievedScore: '', maxScore: '10' } },
        })}
      />
    );
    const achievedInput = screen.getByRole('textbox', { name: 'alm.externallearning.score' });
    fireEvent.change(achievedInput, { target: { value: '5' } });
    expect(setScoreError).toHaveBeenCalledWith('');
  });

  it('validateScore_negativeAchievedLessThanPositiveMax_noError', () => {
    const setScoreError = jest.fn();
    render(
      <ExternalLearningFormFields
        form={makeScoreForm()}
        state={makeState({
          setScoreError,
          formValues: { score: { achievedScore: '', maxScore: '10' } },
        })}
      />
    );
    const achievedInput = screen.getByRole('textbox', { name: 'alm.externallearning.score' });
    fireEvent.change(achievedInput, { target: { value: '-5' } });
    expect(setScoreError).toHaveBeenCalledWith('');
  });
});

describe('ExternalLearningFormFields – getUploadedFileIcon extension dispatch', () => {
  function renderUploaded(fileName: string) {
    render(
      <ExternalLearningFormFields
        form={makeForm()}
        state={makeState({ fileNames: { attachments: [fileName] } })}
      />
    );
  }

  it('pdf_showsPdfIcon', () => {
    renderUploaded('report.pdf');
    expect(screen.getByTestId('icon-pdf')).toBeInTheDocument();
  });

  it('doc_showsDocIcon', () => {
    renderUploaded('report.doc');
    expect(screen.getByTestId('icon-doc')).toBeInTheDocument();
  });

  it('docx_showsDocIcon', () => {
    renderUploaded('report.docx');
    expect(screen.getByTestId('icon-doc')).toBeInTheDocument();
  });

  it('jpg_showsImageIcon', () => {
    renderUploaded('photo.jpg');
    expect(screen.getByTestId('icon-image')).toBeInTheDocument();
  });

  it('jpeg_showsImageIcon', () => {
    renderUploaded('photo.jpeg');
    expect(screen.getByTestId('icon-image')).toBeInTheDocument();
  });

  it('png_showsImageIcon', () => {
    renderUploaded('screenshot.png');
    expect(screen.getByTestId('icon-image')).toBeInTheDocument();
  });

  it('unknownExtension_showsGenericIcon', () => {
    renderUploaded('archive.zip');
    expect(screen.getByTestId('icon-generic')).toBeInTheDocument();
  });

  it('noExtension_showsGenericIcon', () => {
    renderUploaded('filewithoutextension');
    expect(screen.getByTestId('icon-generic')).toBeInTheDocument();
  });
});
