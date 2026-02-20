import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EstadiasComponent } from './estadias.component';

describe('EstadiasComponent', () => {
  let component: EstadiasComponent;
  let fixture: ComponentFixture<EstadiasComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EstadiasComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(EstadiasComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
