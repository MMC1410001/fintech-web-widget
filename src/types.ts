export enum WidgetState {
    Initial = 'initial',
    Expanded = 'expanded',
    Minimized = 'minimized',
    Ended = 'ended',
}

export interface TranscriptMessage {
    speaker: string;
    text: string;
}
