<?php
use Illuminate\Database\Migrations\Migration;use Illuminate\Database\Schema\Blueprint;use Illuminate\Support\Facades\Schema;
return new class extends Migration {public function up():void{Schema::create('historique_statuts',function(Blueprint $t){$t->id();$t->foreignId('colis_id')->constrained()->cascadeOnDelete();$t->foreignId('user_id')->nullable()->constrained('users');$t->string('status');$t->text('notes')->nullable();$t->timestamps();});}public function down():void{Schema::dropIfExists('historique_statuts');}};
