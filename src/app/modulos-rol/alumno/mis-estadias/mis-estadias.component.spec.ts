import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MisEstadiasComponent } from './mis-estadias.component';

describe('MisEstadiasComponent', () => {
  let component: MisEstadiasComponent;
  let fixture: ComponentFixture<MisEstadiasComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MisEstadiasComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MisEstadiasComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
