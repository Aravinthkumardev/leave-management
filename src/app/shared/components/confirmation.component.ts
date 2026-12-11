import { ChangeDetectionStrategy, Component, ElementRef, afterNextRender, inject, input, output, viewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';
@Component({selector:'app-confirmation',imports:[FormsModule,TranslatePipe],changeDetection:ChangeDetectionStrategy.OnPush,
templateUrl: './confirmation.component.html',
styleUrl: './confirmation.component.css'})
export class ConfirmationComponent {
 readonly title=input.required<string>();readonly showComments=input(false);readonly confirm=output<string>();readonly cancel=output<void>();
 readonly dialog=viewChild.required<ElementRef<HTMLDialogElement>>('dialog');comments='';
 constructor(){afterNextRender(()=>this.dialog().nativeElement.showModal());}
 close(event:Event){event.preventDefault();this.cancel.emit();}
}
