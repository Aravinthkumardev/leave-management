import { ChangeDetectionStrategy, Component, ElementRef, afterNextRender, inject, input, output, viewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';
@Component({selector:'app-confirmation',imports:[FormsModule,TranslatePipe],changeDetection:ChangeDetectionStrategy.OnPush,
template:`<dialog #dialog class="panel w-full max-w-md m-auto text-start" (cancel)="close($event)">
<h2 class="text-lg font-semibold mb-3">{{ title() | translate }}</h2><p class="mb-4">{{ 'confirmAction' | translate }}</p>
@if (showComments()) {<label class="grid gap-2 mb-4">{{ 'comments' | translate }}<textarea [(ngModel)]="comments" rows="3" maxlength="500"></textarea></label>}
<div class="flex justify-end gap-2"><button type="button" (click)="cancel.emit()">{{ 'back' | translate }}</button><button type="button" class="primary" (click)="confirm.emit(comments.trim())">{{ 'confirm' | translate }}</button></div></dialog>`,
styles:['dialog{color:var(--text)}dialog::backdrop{background:rgb(0 0 0 / .45)}']})
export class ConfirmationComponent {
 readonly title=input.required<string>();readonly showComments=input(false);readonly confirm=output<string>();readonly cancel=output<void>();
 readonly dialog=viewChild.required<ElementRef<HTMLDialogElement>>('dialog');comments='';
 constructor(){afterNextRender(()=>this.dialog().nativeElement.showModal());}
 close(event:Event){event.preventDefault();this.cancel.emit();}
}
