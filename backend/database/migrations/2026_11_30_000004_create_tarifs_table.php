<?php
use Illuminate\Database\Migrations\Migration;use Illuminate\Database\Schema\Blueprint;use Illuminate\Support\Facades\Schema;
return new class extends Migration {public function up():void{Schema::create('tarifs',function(Blueprint $t){$t->id();$t->string('label');$t->decimal('min_weight',8,2);$t->decimal('max_weight',8,2);$t->decimal('price',10,2);$t->boolean('active')->default(true);$t->timestamps();});}public function down():void{Schema::dropIfExists('tarifs');}};
