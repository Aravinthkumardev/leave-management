import { ChangeDetectionStrategy, Component, ElementRef, afterNextRender, inject, input, output, viewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';
@Component({selector:'app-confirmation',imports:[FormsModule,TranslatePipe],changeDetection:ChangeDetectionStrategy.OnPush,
template:`<dialog #dialog class="panel m-auto text-start" (cancel)="close($event)">
<h2 class="text-lg font-semibold mb-3">{{ title() | translate }}</h2><p class="mb-4">{{ 'confirmAction' | translate }}</p>
@if (showComments()) {<label class="field mb-4"><span class="field-label">{{ 'comments' | translate }}</span><textarea [(ngModel)]="comments" rows="3" maxlength="500"></textarea></label>}
<div class="action-row justify-end"><button type="button" (click)="cancel.emit()">{{ 'back' | translate }}</button><button type="button" class="primary" (click)="confirm.emit(comments.trim())">{{ 'confirm' | translate }}</button></div></dialog>`,
styles:['dialog{color:var(--text);width:min(448px,calc(100% - 32px));max-height:calc(100dvh - 32px);overflow:auto}dialog::backdrop{background:var(--overlay)}']})
export class ConfirmationComponent {
 readonly title=input.required<string>();readonly showComments=input(false);readonly confirm=output<string>();readonly cancel=output<void>();
 readonly dialog=viewChild.required<ElementRef<HTMLDialogElement>>('dialog');comments='';
 constructor(){afterNextRender(()=>this.dialog().nativeElement.showModal());}
 close(event:Event){event.preventDefault();this.cancel.emit();}
}
