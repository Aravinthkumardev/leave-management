import { ChangeDetectionStrategy, Component, ElementRef, effect, inject, input, viewChild } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import Highcharts from 'highcharts';
import { LanguageService } from '../../core/services/language.service';
import { ThemeService } from '../../core/services/theme.service';
export interface ChartPoint {label:string;value:number;translate?:boolean;}
@Component({selector:'app-leave-chart',imports:[TranslatePipe],changeDetection:ChangeDetectionStrategy.OnPush,
template:`<section class="panel min-w-0"><h2 class="font-semibold mb-3">{{ title() | translate }}</h2>@if(points().length){<div #host class="w-full" [attr.aria-label]="title() | translate" role="img"></div>}@else{<p class="py-12 text-center">{{ 'empty' | translate }}</p>}</section>`})
export class LeaveChartComponent {
 readonly title=input.required<string>();readonly points=input.required<readonly ChartPoint[]>();readonly kind=input<'column'|'line'|'bar'>('column');
 private readonly host=viewChild<ElementRef<HTMLDivElement>>('host');
 private readonly translate=inject(TranslateService);private readonly locale=inject(LanguageService);private readonly theme=inject(ThemeService);
 private readonly languageEvent=toSignal(this.translate.onLangChange);
 constructor(){
  effect(onCleanup=>{
   const target=this.host(),points=this.points(),kind=this.kind(),rtl=this.locale.language()==='ar',dark=this.theme.theme()==='dark';
   this.languageEvent();
   if(!target||!points.length)return;
   const label=(key:string)=>String(this.translate.instant(key));
   const chart=Highcharts.chart(target.nativeElement,{
    chart:{type:kind,backgroundColor:'transparent',height:265,style:{fontFamily:'inherit'},animation:false},
    title:{text:undefined},credits:{enabled:false},legend:{enabled:false},colors:[dark?'#818cf8':'#4f46e5'],
    xAxis:{categories:points.map(p=>p.translate?label(p.label):p.label),reversed:rtl,labels:{style:{color:'var(--text-secondary)'}},lineColor:'var(--border)',tickColor:'var(--border)'},
    yAxis:{min:0,allowDecimals:false,opposite:rtl,title:{text:undefined},labels:{style:{color:'var(--text-secondary)'}},gridLineColor:'var(--border)'},
    tooltip:{backgroundColor:dark?'#1e293b':'#ffffff',style:{color:dark?'#f1f5f9':'#1e293b'},headerFormat:'{point.key}<br/>',pointFormat:'{point.y}'},
    plotOptions:{series:{animation:false}},
    series:[{type:kind,name:label(this.title()),data:points.map(p=>p.value)}] as Highcharts.SeriesOptionsType[]
   });
   onCleanup(()=>chart.destroy());
  });
 }
}
